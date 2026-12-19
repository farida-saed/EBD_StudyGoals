import { useState, useEffect } from "react";
import "./ExamPlanner.css";

const API_URL = "http://localhost:3000/api/exams";

function ExamPlanner({ onBack }) {
  const [exams, setExams] = useState([]);
  const [course, setCourse] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const sortExamsChronologically = (examList) => {
    return [...examList].sort((a, b) => {
      const dateA = String(a.date || "").slice(0, 10);
      const dateB = String(b.date || "").slice(0, 10);

      if (dateA !== dateB) {
        return dateA.localeCompare(dateB);
      }

      return String(a.time || "").localeCompare(
        String(b.time || "")
      );
    });
  };

  const formatDisplayDate = (rawDate) => {
    if (!rawDate) return "";

    const cleanDate = String(rawDate).slice(0, 10);
    const [year, month, day] = cleanDate.split("-").map(Number);

    if (!year || !month || !day) return cleanDate;

    const localDate = new Date(year, month - 1, day);

    return localDate.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const fetchExams = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load exams."
        );
      }

      setExams(
        sortExamsChronologically(
          Array.isArray(data) ? data : []
        )
      );

      setStatusMessage("");
    } catch (err) {
      setStatusMessage(
        "Could not load exams. Check your backend connection and login."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const resetForm = () => {
    setCourse("");
    setDate("");
    setTime("");
    setLocation("");
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !course.trim() ||
      !date ||
      !time.trim() ||
      !location.trim()
    ) {
      return;
    }

    const examData = {
      course: course.trim(),
      date,
      time: time.trim(),
      location: location.trim(),
    };

    setSaving(true);
    setStatusMessage("");

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(examData),
      });

      const savedExam = await response.json();

      if (!response.ok) {
        throw new Error(
          savedExam.message || "Could not save exam."
        );
      }

      if (editingId) {
        setExams((previous) =>
          sortExamsChronologically(
            previous.map((item) =>
              item._id === editingId ? savedExam : item
            )
          )
        );
      } else {
        setExams((previous) =>
          sortExamsChronologically([
            ...previous,
            savedExam,
          ])
        );
      }

      resetForm();
    } catch (err) {
      setStatusMessage(
        "Could not save exam. Check your backend connection and login."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (exam) => {
    setEditingId(exam._id);
    setCourse(exam.course || "");
    setDate(String(exam.date || "").slice(0, 10));
    setTime(exam.time || "");
    setLocation(exam.location || "");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    setSaving(true);
    setStatusMessage("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const data = await response.json();

        throw new Error(
          data.message || "Could not delete exam."
        );
      }

      setExams((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setStatusMessage(
        "Could not delete exam right now."
      );
    } finally {
      setSaving(false);
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isUpcoming = (exam) => {
    const examDate = new Date(
      `${String(exam.date).slice(0, 10)}T00:00:00`
    );

    return examDate >= today;
  };

  const upcomingExams = exams.filter(isUpcoming);
  const pastExams = exams.filter(
    (exam) => !isUpcoming(exam)
  );

  return (
    <div className="exam-dashboard-layout">

      {/* SIDEBAR */}

      <aside className="exam-sidebar">

        <div className="exam-sidebar-brand">
          <span className="exam-brand-icon">
            ✳
          </span>

          <div>
            <strong>StudentPlanner</strong>
            <small>YOUR STUDY SPACE</small>
          </div>
        </div>

        <span className="exam-sidebar-label">
          WORKSPACE
        </span>

        <nav className="exam-sidebar-nav">

          <button
            type="button"
            onClick={onBack}
          >
            Overview
          </button>

          <span className="exam-sidebar-active">
            ✦ &nbsp; Exam Planner
          </span>

        </nav>

        <div className="exam-sidebar-footer">
          <span>✦</span>
          <strong>
            Stay one step ahead.
          </strong>
          <small>
            YOU'VE GOT THIS!
          </small>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="exam-dashboard-main">

        {/* TOP BAR */}

        <div className="exam-dashboard-topbar">

          <span>
            Workspace &nbsp; / &nbsp; Exam Planner
          </span>

          <button
            type="button"
            onClick={onBack}
          >
            Back to Overview
          </button>

        </div>

        <div className="exam-dashboard-content">

          {/* HEADING */}

          <header className="exam-dashboard-heading">

            <span className="exam-eyebrow">
              YOUR ACADEMIC PLANNER
            </span>

            <h1>
              Exam Planner
              <span>.</span>
            </h1>

            <p>
              Organize your exams, track locations,
              and stay prepared for every exam day.
            </p>

          </header>

          {/* STATISTICS */}

          <section className="exam-dashboard-stats">

            <div className="exam-dashboard-stat total">

              <span>Total Exams</span>

              <strong>
                {exams.length}
              </strong>

              <small>
                Exams in your planner
              </small>

            </div>

            <div className="exam-dashboard-stat upcoming">

              <span>Upcoming Exams</span>

              <strong>
                {upcomingExams.length}
              </strong>

              <small>
                Exams still ahead
              </small>

            </div>

            <div className="exam-dashboard-stat past">

              <span>Past Exams</span>

              <strong>
                {pastExams.length}
              </strong>

              <small>
                Exams already passed
              </small>

            </div>

          </section>

          {/* STATUS MESSAGE */}

          {statusMessage && (
            <div
              className="exam-status-banner"
              role="alert"
            >
              {statusMessage}
            </div>
          )}

          {/* ADD EXAM FORM */}

          <section className="exam-dashboard-form-card">

            <span className="exam-eyebrow">
              PLAN AHEAD
            </span>

            <h2>
              {editingId
                ? "Edit Exam"
                : "Add a New Exam"}
            </h2>

            <p className="exam-form-description">
              Keep all your exam details in one place.
            </p>

            <form
              className="exam-dashboard-form"
              onSubmit={handleSubmit}
            >

              <div className="exam-dashboard-field">

                <label htmlFor="exam-course">
                  Course Name
                </label>

                <input
                  id="exam-course"
                  type="text"
                  placeholder="e.g. Electronic Business"
                  value={course}
                  onChange={(event) =>
                    setCourse(event.target.value)
                  }
                  required
                />

              </div>

              <div className="exam-dashboard-field">

                <label htmlFor="exam-date">
                  Exam Date
                </label>

                <input
                  id="exam-date"
                  type="date"
                  value={date}
                  onChange={(event) =>
                    setDate(event.target.value)
                  }
                  required
                />

              </div>

              <div className="exam-dashboard-field">

                <label htmlFor="exam-time">
                  Exam Time
                </label>

                <input
                  id="exam-time"
                  type="time"
                  value={time}
                  onChange={(event) =>
                    setTime(event.target.value)
                  }
                  required
                />

              </div>

              <div className="exam-dashboard-field">

                <label htmlFor="exam-location">
                  Location / Room
                </label>

                <input
                  id="exam-location"
                  type="text"
                  placeholder="e.g. Hall B2 / Room 304"
                  value={location}
                  onChange={(event) =>
                    setLocation(event.target.value)
                  }
                  required
                />

              </div>

              <div className="exam-dashboard-actions">

                <button
                  type="submit"
                  className="exam-dashboard-primary"
                  disabled={saving || loading}
                >
                  {editingId
                    ? "Save Changes"
                    : "+ Add Exam"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="exam-dashboard-secondary"
                    onClick={resetForm}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                )}

              </div>

            </form>

          </section>

          {/* EXAM LIST */}

          <section className="exam-dashboard-list-card">

            <div className="exam-dashboard-list-heading">

              <div>

                <span className="exam-eyebrow">
                  STAY PREPARED
                </span>

                <h2>
                  My Exams
                </h2>

              </div>

              <span className="exam-dashboard-count">
                {exams.length}{" "}
                {exams.length === 1
                  ? "EXAM"
                  : "EXAMS"}
              </span>

            </div>

            {loading ? (

              <div className="exam-dashboard-empty">
                <p>Loading exams...</p>
              </div>

            ) : exams.length === 0 ? (

              <div className="exam-dashboard-empty">

                <span>✦</span>

                <h3>
                  No exams scheduled yet
                </h3>

                <p>
                  Add your first exam using the form above.
                </p>

              </div>

            ) : (

              <div className="exam-dashboard-cards">

                {exams.map((exam) => (

                  <article
                    className="exam-dashboard-item"
                    key={exam._id}
                  >

                    <div className="exam-dashboard-item-main">

                      <h3>
                        {exam.course}
                      </h3>

                      <div className="exam-dashboard-meta">

                        <span>
                          {formatDisplayDate(exam.date)}
                        </span>

                        <span>
                          {exam.time}
                        </span>

                        <span>
                          {exam.location}
                        </span>

                      </div>

                    </div>

                    <div className="exam-dashboard-item-right">

                      <span
                        className={`exam-dashboard-status ${
                          isUpcoming(exam)
                            ? "upcoming"
                            : "past"
                        }`}
                      >
                        {isUpcoming(exam)
                          ? "Upcoming"
                          : "Past"}
                      </span>

                      <button
                        type="button"
                        className="exam-dashboard-edit"
                        onClick={() =>
                          handleEdit(exam)
                        }
                        disabled={saving}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="exam-dashboard-delete"
                        onClick={() =>
                          handleDelete(exam._id)
                        }
                        disabled={saving}
                      >
                        Delete
                      </button>

                    </div>

                  </article>

                ))}

              </div>

            )}

          </section>

        </div>

      </main>

    </div>
  );
}

export default ExamPlanner;