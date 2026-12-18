
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./StudyNotes.css";

const API_URL = "http://localhost:3000/api/study-notes";

function StudyNotes() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const response = await fetch(API_URL, {
          headers: getHeaders(),
        });

        if (!response.ok) {
          throw new Error("Failed to load notes. Please log in again.");
        }

        const data = await response.json();
        setNotes(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  const saveNote = async () => {
    if (!title.trim() || !content.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setError("");

      const url = editingId ? `${API_URL}/${editingId}` : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save note.");
      }

      const savedNote = await response.json();

      if (editingId) {
        setNotes((previous) =>
          previous.map((note) =>
            note._id === editingId ? savedNote : note
          )
        );
      } else {
        setNotes((previous) => [savedNote, ...previous]);
      }

      setTitle("");
      setContent("");
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const editNote = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setEditingId(note._id);
  };

  const deleteNote = async (id) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to delete note.");
      }

      setNotes((previous) =>
        previous.filter((note) => note._id !== id)
      );

      if (editingId === id) {
        setTitle("");
        setContent("");
        setEditingId(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const cancelEdit = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
  };

  return (
    <div className="sn-page">
      <div className="sn-container">

        <Link to="/dashboard" className="sn-back">
          ← Back to Dashboard
        </Link>

        <header className="sn-header">
          <span className="sn-eyebrow">
            YOUR STUDY SPACE
          </span>

          <h1>Study Notes.</h1>

          <p>
            Capture your ideas, organize your thoughts,
            and keep learning.
          </p>
        </header>

        {error && (
          <div className="sn-error" role="alert">
            {error}
          </div>
        )}

        <div className="sn-layout">

          <section className="sn-form-card">
            <span className="sn-eyebrow">
              {editingId
                ? "MAKE IT BETTER"
                : "CAPTURE YOUR IDEAS"}
            </span>

            <h2>
              {editingId ? "Edit your note" : "Create a note"}
            </h2>

            <p>Keep everything you learn in one place.</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveNote();
              }}
            >
              <label htmlFor="note-title">
                Note title
              </label>

              <input
                id="note-title"
                type="text"
                placeholder="e.g. Lecture 8 — React"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label htmlFor="note-content">
                Your notes
              </label>

              <textarea
                id="note-content"
                placeholder="Start writing your notes here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />

              <button
                type="submit"
                className="sn-add"
                disabled={loading}
              >
                {editingId ? "Update Note" : "+ Add Note"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="sn-cancel"
                  onClick={cancelEdit}
                >
                  Cancel Editing
                </button>
              )}
            </form>
          </section>

          <section className="sn-notes-section">

            <div className="sn-notes-heading">
              <h2>My Notes</h2>

              <span className="sn-count">
                {notes.length}{" "}
                {notes.length === 1 ? "note" : "notes"}
              </span>
            </div>

            {loading ? (
              <div className="sn-empty">
                <p>Loading your notes...</p>
              </div>
            ) : notes.length === 0 ? (
              <div className="sn-empty">
                <div className="sn-empty-icon">✳</div>

                <h3>A fresh page awaits.</h3>

                <p>
                  Create your first note and start building
                  your study collection.
                </p>
              </div>
            ) : (
              <div className="sn-notes-grid">
                {notes.map((note) => (
                  <article
                    className="sn-note-card"
                    key={note._id}
                  >
                    <span className="sn-note-tag">
                      STUDY NOTE
                    </span>

                    <h3>{note.title}</h3>

                    <p>{note.content}</p>

                    <div className="sn-note-footer">
                      <span>
                        {note.createdAt
                          ? new Date(
                              note.createdAt
                            ).toLocaleDateString()
                          : "My note"}
                      </span>

                      <div className="sn-actions">
                        <button
                          type="button"
                          className="sn-edit"
                          onClick={() => editNote(note)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="sn-delete"
                          onClick={() => deleteNote(note._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}

export default StudyNotes;
