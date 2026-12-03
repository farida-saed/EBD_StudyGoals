import { useEffect, useState } from "react";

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
    <div style={{ padding: "24px", maxWidth: "800px", margin: "auto" }}>
      <h2>Study Notes</h2>
      <p>Organize your study notes in one place.</p>

      {error && (
        <p style={{ color: "red" }}>{error}</p>
      )}

      <div style={{ marginBottom: "24px" }}>
        <input
          type="text"
          placeholder="Note Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
          }}
        />

        <textarea
          placeholder="Write your notes here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows="6"
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
          }}
        />

        <button onClick={saveNote}>
          {editingId ? "Update Note" : "Add Note"}
        </button>

        {editingId && (
          <button
            onClick={cancelEdit}
            style={{ marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}
      </div>

      <h3>My Notes</h3>

      {loading ? (
        <p>Loading notes...</p>
      ) : notes.length === 0 ? (
        <p>No notes added yet.</p>
      ) : (
        notes.map((note) => (
          <div
            key={note._id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "12px",
            }}
          >
            <h4>{note.title}</h4>
            <p style={{ whiteSpace: "pre-wrap" }}>
              {note.content}
            </p>

            <button onClick={() => editNote(note)}>
              Edit
            </button>

            <button
              onClick={() => deleteNote(note._id)}
              style={{ marginLeft: "10px" }}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default StudyNotes;