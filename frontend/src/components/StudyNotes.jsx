import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./StudyNotes.css";

const API_URL = "http://localhost:3000/api/study-notes";

export default function StudyNotes() {
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const goToDashboard = () => {
    navigate("/dashboard");
  };

  const getHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    };
  };

  const request = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...getHeaders(),
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Something went wrong."
      );
    }

    return data;
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await request(API_URL);

      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError("Please enter a title and note content.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      title: title.trim(),
      content: content.trim(),
    };

    try {
      if (editingId) {
        const updatedNote = await request(
          `${API_URL}/${editingId}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        setNotes((previous) =>
          previous.map((note) =>
            note._id === editingId ? updatedNote : note
          )
        );
      } else {
        const newNote = await request(API_URL, {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setNotes((previous) => [
          newNote,
          ...previous,
        ]);
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (note) => {
    setEditingId(note._id);
    setTitle(note.title || "");
    setContent(note.content || "");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");

    try {
      await request(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      setNotes((previous) =>
        previous.filter((note) => note._id !== id)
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

  const totalNotes = notes.length;

  const recentNotes = notes.filter((note) => {
    if (!note.createdAt) return false;

    const created = new Date(note.createdAt);
    const now = new Date();

    return (
      now - created <=
      7 * 24 * 60 * 60 * 1000
    );
  }).length;

  const sortedNotes = [...notes].sort((a, b) => {
    const dateA = new Date(a.createdAt || 0);
    const dateB = new Date(b.createdAt || 0);

    return dateB - dateA;
  });

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="notes-dashboard-layout">

      {/* SIDEBAR */}

      <aside className="notes-sidebar">

        <div className="notes-sidebar-brand">

          <span className="notes-brand-icon">
            ✳
          </span>

          <div>
            <strong>StudentPlanner</strong>
            <small>YOUR STUDY SPACE</small>
          </div>

        </div>

        <span className="notes-sidebar-label">
          WORKSPACE
        </span>

        <nav className="notes-sidebar-nav">

          <button
            type="button"
            onClick={goToDashboard}
          >
            Overview
          </button>

          <span className="notes-sidebar-active">
            ✦ &nbsp; Study Notes
          </span>

        </nav>

        <div className="notes-sidebar-footer">

          <span>✦</span>

          <strong>
            Every great idea starts with a note.
          </strong>

          <small>
            YOU'VE GOT THIS!
          </small>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="notes-dashboard-main">

        {/* TOP BAR */}

        <div className="notes-dashboard-topbar">

          <span>
            Workspace &nbsp; / &nbsp; Study Notes
          </span>

          <button
            type="button"
            onClick={goToDashboard}
          >
            Back to Overview
          </button>

        </div>

        <div className="notes-dashboard-content">

          {/* PAGE HEADER */}

          <header className="notes-dashboard-heading">

            <span className="notes-eyebrow">
              YOUR PERSONAL STUDY PLANNER
            </span>

            <h1>
              Study Notes<span>.</span>
            </h1>

            <p>
              Capture your ideas, organize your thoughts,
              and keep everything you learn in one place.
            </p>

          </header>

          {/* STATISTICS */}

          <section className="notes-dashboard-stats">

            <div className="notes-dashboard-stat total">

              <span>Total Notes</span>

              <strong>{totalNotes}</strong>

              <small>
                Notes in your collection
              </small>

            </div>

            <div className="notes-dashboard-stat recent">

              <span>Recently Added</span>

              <strong>{recentNotes}</strong>

              <small>
                Notes created in the last 7 days
              </small>

            </div>

            <div className="notes-dashboard-stat progress">

              <span>Your Collection</span>

              <strong>{totalNotes}</strong>

              <small>
                Saved study resources
              </small>

            </div>

          </section>

          {/* ERROR MESSAGE */}

          {error && (
            <div
              className="notes-status-banner"
              role="alert"
            >
              {error}
            </div>
          )}

          {/* ADD NOTE FORM */}

          <section className="notes-dashboard-form-card">

            <span className="notes-eyebrow">
              CAPTURE YOUR IDEAS
            </span>

            <h2>
              {editingId
                ? "Edit Your Note"
                : "Create a New Note"}
            </h2>

            <p className="notes-form-description">
              Keep everything you learn in one place.
            </p>

            <form
              className="notes-dashboard-form"
              onSubmit={handleSubmit}
            >

              <div className="notes-dashboard-field">

                <label htmlFor="note-title">
                  Note Title
                </label>

                <input
                  id="note-title"
                  type="text"
                  placeholder="e.g. Lecture 8 – React"
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  required
                />

              </div>

              <div className="notes-dashboard-field">

                <label htmlFor="note-content">
                  Your Notes
                </label>

                <textarea
                  id="note-content"
                  placeholder="Start writing your notes here..."
                  value={content}
                  onChange={(event) =>
                    setContent(event.target.value)
                  }
                  rows="6"
                  required
                />

              </div>

              <div className="notes-dashboard-actions">

                <button
                  type="submit"
                  className="notes-dashboard-primary"
                  disabled={saving || loading}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "+ Add Note"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="notes-dashboard-secondary"
                    onClick={resetForm}
                    disabled={saving}
                  >
                    Cancel Editing
                  </button>
                )}

              </div>

            </form>

          </section>

          {/* MY NOTES */}

          <section className="notes-dashboard-list-card">

            <div className="notes-dashboard-list-heading">

              <div>

                <span className="notes-eyebrow">
                  YOUR STUDY COLLECTION
                </span>

                <h2>My Notes</h2>

              </div>

              <span className="notes-dashboard-count">
                {totalNotes}{" "}
                {totalNotes === 1 ? "NOTE" : "NOTES"}
              </span>

            </div>

            {loading ? (

              <div className="notes-dashboard-empty">
                <p>Loading notes...</p>
              </div>

            ) : sortedNotes.length === 0 ? (

              <div className="notes-dashboard-empty">

                <span>✳</span>

                <h3>
                  A fresh page awaits.
                </h3>

                <p>
                  Create your first note and start
                  building your study collection.
                </p>

              </div>

            ) : (

              <div className="notes-dashboard-cards">

                {sortedNotes.map((note) => (

                  <article
                    className="notes-dashboard-item"
                    key={note._id}
                  >

                    <div className="notes-dashboard-item-header">

                      <div>

                        <h3>{note.title}</h3>

                        {note.createdAt && (
                          <span className="notes-dashboard-date">
                            {formatDate(note.createdAt)}
                          </span>
                        )}

                      </div>

                      <span className="notes-dashboard-note-badge">
                        STUDY NOTE
                      </span>

                    </div>

                    <p className="notes-dashboard-note-content">
                      {note.content}
                    </p>

                    <div className="notes-dashboard-item-actions">

                      <button
                        type="button"
                        className="notes-dashboard-edit"
                        onClick={() => handleEdit(note)}
                        disabled={saving}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="notes-dashboard-delete"
                        onClick={() =>
                          handleDelete(note._id)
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