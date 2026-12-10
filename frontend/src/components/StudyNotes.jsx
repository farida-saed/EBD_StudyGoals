
import { useEffect, useState } from "react";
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

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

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
    setError("");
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
    setError("");
  };

  return (
    <main className="study-notes-page">

      <a className="sn-back" href="/dashboard">
        ← Back to Dashboard
      </a>

      <header className="sn-header">
        <span className="sn-eyebrow">
          YOUR PERSONAL STUDY SPACE
        </span>

        <h1>Study Notes</h1>

        <p>All your ideas, neatly organized.</p>
      </header>

      {error && (
        <div className="sn-error" role="alert">
          {error}
        </div>
      )}

      <section className="sn-form">
        <h2>
          {editingId ? "Edit your note" : "Create a new note"}
        </h2>

        <label htmlFor="sn-title">Note Title</label>

        <input
          id="sn-title"
          type="text"
          placeholder="Enter your note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label htmlFor="sn-content">Note Content</label>

        <textarea
          id="sn-content"
          placeholder="Write your notes here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
        />

        <button
          type="button"
          className="sn-primary"
          onClick={saveNote}
        >
          {editingId ? "Update Note" : "Add Note ↗"}
        </button>

        {editingId && (
          <button
            type="button"
            className="sn-secondary"
            onClick={cancelEdit}
          >
            Cancel
          </button>
        )}
      </section>

      <section className="sn-saved">
        <div className="sn-section-heading">
          <h2>My Notes</h2>
          <span>{notes.length} NOTES</span>
        </div>

        {loading ? (
          <div className="sn-empty">
            Loading notes...
          </div>
        ) : notes.length === 0 ? (
          <div className="sn-empty">
            <h3>No notes added yet.</h3>
            <p>Create your first study note.</p>
          </div>
        ) : (
          <div className="sn-grid">
            {notes.map((note) => (
              <article
                key={note._id}
                className="sn-card"
              >
                <h3>{note.title}</h3>

                <p>{note.content}</p>

                <div className="sn-actions">
                  <button
                    type="button"
                    className="sn-secondary"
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
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="sn-footer">
        Made for students, by students.
      </footer>

    </main>
  );
}

export default StudyNotes;
