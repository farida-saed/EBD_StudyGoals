import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./AssignmentTracker.css";

const API_URL = "http://localhost:3000/api/assignments";

export default function AssignmentTracker() {
  const [assignments, setAssignments] = useState([]);
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [deadline, setDeadline] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function getHeaders() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    };
  }

  useEffect(() => {
    async function loadAssignments() {
      try {
        const response = await fetch(API_URL, {
          headers: getHeaders(),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load assignments"
          );
        }

        setAssignments(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadAssignments();
  }, []);

  function resetForm() {
    setTitle("");
    setCourse("");
    setDeadline("");
    setEditingId(null);
  }

  async function saveAssignment(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            title,
            course,
            deadline,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save assignment"
        );
      }

      if (editingId) {
        setAssignments((previous) =>
          previous.map((assignment) =>
            assignment._id === editingId
              ? data
              : assignment
          )
        );
      } else {
        setAssignments((previous) => [...previous, data]);
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(assignment) {
    setEditingId(assignment._id);
    setTitle(assignment.title);
    setCourse(assignment.course);
    setDeadline(assignment.deadline.slice(0, 10));
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function toggleSubmitted(assignment) {
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/${assignment._id}`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify({
            submitted: !assignment.submitted,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update assignment"
        );
      }

      setAssignments((previous) =>
        previous.map((item) =>
          item._id === assignment._id ? data : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteAssignment(id) {
    setError("");

    if (!window.confirm("Delete this assignment?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (!response.ok) {
        const data = await response.json();

        throw new Error(
          data.message || "Failed to delete assignment"
        );
      }

      setAssignments((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    }
  }

  const submittedCount = assignments.filter(
    (assignment) => assignment.submitted
  ).length;

  const pendingCount =
    assignments.length - submittedCount;

  return (
    <div className="dashboard assignment-tracker">

      {/* SIDEBAR */}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">✳</div>

          <div>
            <h1 id="project-name">StudentPlanner</h1>
            <span>YOUR STUDY SPACE</span>
          </div>
        </div>

        <div className="sidebar-heading">
          WORKSPACE
        </div>

        <nav className="navigation">
          <Link
            className="nav-link"
            to="/dashboard"
          >
            <span>◫</span> Overview
          </Link>

          <Link
            className="nav-link active"
            to="/assignments"
            aria-current="page"
          >
            <span>✦</span> Assignments
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-illustration">
            ✦
          </div>

          <p>One assignment at a time.</p>
          <span>YOU'VE GOT THIS!</span>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOP BAR */}

        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> Assignments
          </div>

          <Link
            to="/dashboard"
            className="tracker-back-btn"
          >
            Back to Overview
          </Link>
        </header>

        <div className="tracker-content">

          {/* PAGE HEADING */}

          <div className="page-heading tracker-heading">
            <div>
              <span className="eyebrow">
                YOUR PERSONAL STUDY PLANNER
              </span>

              <h2>
                My Assignments
                <span className="dot">.</span>
              </h2>

              <p>
                Organize your assignments, stay on track,
                and never miss a deadline.
              </p>
            </div>
          </div>

          {/* STATISTICS */}

          <div className="tracker-stats">

            <div className="tracker-stat total">
              <span>Total Assignments</span>

              <strong>
                {loading ? "—" : assignments.length}
              </strong>

              <small>
                Assignments in your planner
              </small>
            </div>

            <div className="tracker-stat pending">
              <span>Pending</span>

              <strong>
                {loading ? "—" : pendingCount}
              </strong>

              <small>
                Assignments not yet submitted
              </small>
            </div>

            <div className="tracker-stat submitted">
              <span>Submitted</span>

              <strong>
                {loading ? "—" : submittedCount}
              </strong>

              <small>
                Assignments marked as submitted
              </small>
            </div>

          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <p className="tracker-error" role="alert">
              {error}
            </p>
          )}

          {/* ADD ASSIGNMENT FORM */}

          <section className="tracker-form-card">

            <div className="tracker-form-heading">
              <span className="eyebrow">
                PLAN YOUR WORK
              </span>

              <h3>
                {editingId
                  ? "Edit Assignment"
                  : "New Assignment"}
              </h3>

              <p>
                Keep track of your coursework and deadlines.
              </p>
            </div>

            <form
              className="tracker-form"
              onSubmit={saveAssignment}
            >

              <div className="tracker-field">
                <label htmlFor="assignment-title">
                  Assignment Title
                </label>

                <input
                  id="assignment-title"
                  type="text"
                  placeholder="e.g. Final Project"
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  required
                />
              </div>

              <div className="tracker-field">
                <label htmlFor="assignment-course">
                  Course
                </label>

                <input
                  id="assignment-course"
                  type="text"
                  placeholder="e.g. Database Management"
                  value={course}
                  onChange={(event) =>
                    setCourse(event.target.value)
                  }
                  required
                />
              </div>

              <div className="tracker-field">
                <label htmlFor="assignment-deadline">
                  Deadline
                </label>

                <input
                  id="assignment-deadline"
                  type="date"
                  value={deadline}
                  onChange={(event) =>
                    setDeadline(event.target.value)
                  }
                  required
                />
              </div>

              <div className="tracker-form-actions">
                <button
                  type="submit"
                  className="tracker-primary-btn"
                  disabled={saving || loading}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "+ Add Assignment"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="tracker-secondary-btn"
                    onClick={resetForm}
                    disabled={saving}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

            </form>
          </section>

          {/* ASSIGNMENT LIST */}

          <section className="tracker-list-section">

            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  STAY ON TRACK
                </span>

                <h2>My Assignments</h2>
              </div>

              <span className="section-count">
                {assignments.length}{" "}
                {assignments.length === 1
                  ? "ASSIGNMENT"
                  : "ASSIGNMENTS"}
              </span>
            </div>

            {loading && (
              <div className="tracker-empty">
                Loading assignments...
              </div>
            )}

            {!loading &&
              !error &&
              assignments.length === 0 && (
                <div className="tracker-empty">
                  <span className="tracker-empty-symbol">
                    ✦
                  </span>

                  <h3>No assignments yet</h3>

                  <p>
                    Add your first assignment and start
                    organizing your deadlines.
                  </p>
                </div>
              )}

            <div className="tracker-assignment-grid">

              {assignments.map((assignment) => (
                <article
                  className="tracker-assignment-card"
                  key={assignment._id}
                >

                  <div className="tracker-card-header">
                    <h4>{assignment.title}</h4>

                    <span
                      className={`tracker-status ${
                        assignment.submitted
                          ? "submitted"
                          : "pending"
                      }`}
                    >
                      {assignment.submitted
                        ? "Submitted"
                        : "Pending"}
                    </span>
                  </div>

                  <p>
                    <strong>Course:</strong>{" "}
                    {assignment.course}
                  </p>

                  <p>
                    <strong>Deadline:</strong>{" "}
                    {assignment.deadline.slice(0, 10)}
                  </p>

                  <div className="tracker-card-actions">

                    <button
                      type="button"
                      className="tracker-edit-btn"
                      onClick={() =>
                        startEditing(assignment)
                      }
                      disabled={saving}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="tracker-submit-btn"
                      onClick={() =>
                        toggleSubmitted(assignment)
                      }
                      disabled={saving}
                    >
                      {assignment.submitted
                        ? "Mark Pending"
                        : "Mark Submitted"}
                    </button>

                    <button
                      type="button"
                      className="tracker-delete-btn"
                      onClick={() =>
                        deleteAssignment(assignment._id)
                      }
                      disabled={saving}
                    >
                      Delete
                    </button>

                  </div>
                </article>
              ))}

            </div>

          </section>

          <footer className="footer">
            <span>© 2026 Student Planner</span>
            <span>Made for students, by students.</span>
          </footer>

        </div>
      </main>
    </div>
  );
}