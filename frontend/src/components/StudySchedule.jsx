import { useEffect, useState } from "react";
import "./StudySchedule.css";

const API_URL = "http://localhost:3000/api/study-sessions";

const emptyForm = {
  subject: "",
  date: "",
  startTime: "",
  endTime: "",
  notes: "",
};

export default function StudySchedule({ onBack }) {
  const [sessions, setSessions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const request = async (path = "", options = {}) => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Please log in to manage study sessions.");
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || `Request failed (${response.status}).`
      );
    }

    return data;
  };

  useEffect(() => {
    let active = true;

    const loadSessions = async () => {
      try {
        const data = await request();

        if (active) {
          setSessions(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadSessions();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.subject.trim() ||
      !form.date ||
      !form.startTime ||
      !form.endTime
    ) {
      alert("Please complete all required fields.");
      return;
    }

    if (form.startTime >= form.endTime) {
      alert("End time must be after start time.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      ...form,
      subject: form.subject.trim(),
    };

    try {
      if (editingId !== null) {
        const updated = await request(`/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setSessions((previous) =>
          previous.map((session) =>
            session._id === editingId ? updated : session
          )
        );
      } else {
        const created = await request("", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSessions((previous) => [...previous, created]);
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (session) => {
    setForm({
      subject: session.subject,
      date: session.date,
      startTime: session.startTime,
      endTime: session.endTime,
      notes: session.notes || "",
    });

    setEditingId(session._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    setSaving(true);
    setError("");

    try {
      await request(`/${id}`, {
        method: "DELETE",
      });

      setSessions((previous) =>
        previous.filter((session) => session._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleCompleted = async (id) => {
    const session = sessions.find(
      (item) => item._id === id
    );

    if (!session) return;

    setSaving(true);
    setError("");

    try {
      const updated = await request(`/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          completed: !session.completed,
        }),
      });

      setSessions((previous) =>
        previous.map((item) =>
          item._id === id ? updated : item
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const sortedSessions = [...sessions].sort((a, b) => {
    const first = `${a.date} ${a.startTime}`;
    const second = `${b.date} ${b.startTime}`;

    return first.localeCompare(second);
  });

  const completedCount = sessions.filter(
    (session) => session.completed
  ).length;

  const upcomingCount = sessions.length - completedCount;

  return (
    <div className="study-dashboard-layout">

      {/* SIDEBAR */}

      <aside className="study-sidebar">
        <div className="study-sidebar-brand">
          <span className="study-brand-icon">✳</span>

          <div>
            <strong>StudentPlanner</strong>
            <small>YOUR STUDY SPACE</small>
          </div>
        </div>

        <span className="study-sidebar-label">
          WORKSPACE
        </span>

        <nav
          className="study-sidebar-nav"
          aria-label="Study Schedule navigation"
        >
          <button
            type="button"
            onClick={onBack}
          >
            Overview
          </button>

          <span className="study-sidebar-active">
            ✦ &nbsp; Study Schedule
          </span>
        </nav>

        <div className="study-sidebar-footer">
          <span>✦</span>

          <strong>
            Make every hour count.
          </strong>

          <small>
            YOU'VE GOT THIS!
          </small>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}

      <main className="study-dashboard-main">

        {/* TOP NAVIGATION */}

        <div className="study-dashboard-topbar">
          <span>
            Workspace &nbsp; / &nbsp; Study Schedule
          </span>

          <button
            type="button"
            onClick={onBack}
          >
            Back to Overview
          </button>
        </div>

        {/* STUDY SCHEDULE CONTENT */}

        <div className="study-schedule">

          {error && (
            <p
              role="alert"
              style={{
                color: "#b42318",
                padding: "12px",
              }}
            >
              {error}
            </p>
          )}

          {loading && (
            <p role="status">
              Loading study sessions...
            </p>
          )}

          {/* PAGE HEADER */}

          <div className="study-header">
            <div>
              <span className="study-eyebrow">
                YOUR PERSONAL STUDY PLANNER
              </span>

              <h1>
                My Study Schedule
                <span className="study-dot">.</span>
              </h1>

              <p>
                Plan your study sessions, stay organized,
                and make every hour count.
              </p>
            </div>
          </div>

          {/* STATISTICS CARDS */}

          <div className="study-stats">

            <div className="study-stat-card">
              <span>Total Sessions</span>

              <strong>
                {sessions.length}
              </strong>

              <p>
                Study sessions planned
              </p>
            </div>

            <div className="study-stat-card">
              <span>Upcoming</span>

              <strong>
                {upcomingCount}
              </strong>

              <p>
                Sessions not yet completed
              </p>
            </div>

            <div className="study-stat-card">
              <span>Completed</span>

              <strong>
                {completedCount}
              </strong>

              <p>
                Sessions marked as completed
              </p>
            </div>

          </div>

          {/* STUDY SESSION FORM */}

          <section className="study-form-card">

            <div className="study-form-heading">

              <div>
                <span className="study-eyebrow">
                  PLAN YOUR TIME
                </span>

                <h2>
                  {editingId !== null
                    ? "Edit Study Session"
                    : "New Study Session"}
                </h2>

                <p>
                  Set aside time to focus on what matters.
                </p>
              </div>

              <span className="study-form-badge">
                STUDY PLANNER
              </span>

            </div>

            <form
              className="study-form"
              onSubmit={handleSubmit}
            >

              {/* SUBJECT */}

              <div className="study-field">
                <label htmlFor="subject">
                  Subject
                </label>

                <input
                  id="subject"
                  name="subject"
                  type="text"
                  placeholder="e.g. Database Management"
                  value={form.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* DATE */}

              <div className="study-field">
                <label htmlFor="date">
                  Date
                </label>

                <input
                  id="date"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* START TIME */}

              <div className="study-field">
                <label htmlFor="startTime">
                  Start Time
                </label>

                <input
                  id="startTime"
                  name="startTime"
                  type="time"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* END TIME */}

              <div className="study-field">
                <label htmlFor="endTime">
                  End Time
                </label>

                <input
                  id="endTime"
                  name="endTime"
                  type="time"
                  value={form.endTime}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* NOTES */}

              <div className="study-field study-field-full">
                <label htmlFor="notes">
                  Study Notes (Optional)
                </label>

                <textarea
                  id="notes"
                  name="notes"
                  placeholder="What topics will you focus on?"
                  value={form.notes}
                  onChange={handleChange}
                  rows="3"
                />
              </div>

              {/* FORM BUTTONS */}

              <div className="study-form-actions">

                <button
                  type="submit"
                  className="study-primary-button"
                  disabled={saving || loading}
                >
                  {editingId !== null
                    ? "Save Changes"
                    : "+ Add Study Session"}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    className="study-secondary-button"
                    onClick={resetForm}
                  >
                    Cancel Editing
                  </button>
                )}

              </div>

            </form>

          </section>

          {/* STUDY SESSIONS LIST */}

          <section className="study-sessions-section">

            <div className="study-section-heading">

              <div>
                <span className="study-eyebrow">
                  YOUR STUDY PLAN
                </span>

                <h2>
                  My Study Sessions
                </h2>
              </div>

              <span className="study-session-count">
                {sessions.length} Sessions
              </span>

            </div>

            {/* EMPTY STATE */}

            {!loading && sortedSessions.length === 0 ? (

              <div className="study-empty-state">

                <div className="study-empty-icon">
                  ◷
                </div>

                <h3>
                  No study sessions yet
                </h3>

                <p>
                  Your study journey starts here.
                  Add your first session above to get organized.
                </p>

              </div>

            ) : !loading ? (

              <div className="study-session-list">

                {sortedSessions.map((session) => (

                  <article
                    key={session._id}
                    className={`study-session-card ${
                      session.completed
                        ? "is-completed"
                        : ""
                    }`}
                  >

                    <div className="study-session-main">

                      <div className="study-session-icon">
                        ◷
                      </div>

                      <div className="study-session-details">

                        <h3>
                          {session.subject}
                        </h3>

                        <div className="study-session-meta">

                          <span>
                            {session.date}
                          </span>

                          <span>
                            {session.startTime} – {session.endTime}
                          </span>

                        </div>

                        {session.notes && (
                          <p className="study-session-notes">
                            {session.notes}
                          </p>
                        )}

                      </div>

                      <span
                        className={`study-status ${
                          session.completed
                            ? "completed"
                            : "upcoming"
                        }`}
                      >
                        {session.completed
                          ? "Completed"
                          : "Not Completed"}
                      </span>

                    </div>

                    {/* SESSION BUTTONS */}

                    <div className="study-session-actions">

                      <button
                        type="button"
                        className="study-complete-button"
                        disabled={saving || loading}
                        onClick={() =>
                          toggleCompleted(session._id)
                        }
                      >
                        {session.completed
                          ? "Mark Incomplete"
                          : "Mark Completed"}
                      </button>

                      <button
                        type="button"
                        className="study-edit-button"
                        disabled={saving || loading}
                        onClick={() =>
                          handleEdit(session)
                        }
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="study-delete-button"
                        disabled={saving || loading}
                        onClick={() =>
                          handleDelete(session._id)
                        }
                      >
                        Delete
                      </button>

                    </div>

                  </article>

                ))}

              </div>

            ) : null}

          </section>

        </div>

      </main>

    </div>
  );
}