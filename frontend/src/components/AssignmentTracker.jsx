
import { useEffect, useState } from "react";

const API_URL = "http://localhost:3000/api/assignments";

function AssignmentTracker({ onBack }) {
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
      Authorization: `Bearer ${localStorage.getItem("token")}`
    };
  }

  useEffect(() => {
    async function loadAssignments() {
      try {
        const response = await fetch(API_URL, {
          headers: getHeaders()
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
            deadline
          })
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
        setAssignments((previous) => [
          ...previous,
          data
        ]);
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    setTitle("");
    setCourse("");
    setDeadline("");
    setEditingId(null);
  }

  function startEditing(assignment) {
    setEditingId(assignment._id);
    setTitle(assignment.title);
    setCourse(assignment.course);
    setDeadline(assignment.deadline.slice(0, 10));
    setError("");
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
            submitted: !assignment.submitted
          })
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
          item._id === assignment._id
            ? data
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteAssignment(id) {
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/${id}`,
        {
          method: "DELETE",
          headers: getHeaders()
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.message || "Failed to delete assignment"
        );
      }

      setAssignments((previous) =>
        previous.filter(
          (assignment) => assignment._id !== id
        )
      );

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="assignment-tracker">
      <button type="button" onClick={onBack}>
        Back to Overview
      </button>

      <h2>Assignment Tracker</h2>
      <p>
        Organize your assignments and never miss a deadline.
      </p>

      {error && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}

      <form onSubmit={saveAssignment}>
        <input
          type="text"
          placeholder="Assignment title"
          value={title}
          onChange={(event) =>
            setTitle(event.target.value)
          }
          required
        />

        <input
          type="text"
          placeholder="Course"
          value={course}
          onChange={(event) =>
            setCourse(event.target.value)
          }
          required
        />

        <input
          type="date"
          value={deadline}
          onChange={(event) =>
            setDeadline(event.target.value)
          }
          required
        />

        <button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : editingId
              ? "Save Changes"
              : "Add Assignment"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={resetForm}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <h3>My Assignments</h3>

      {loading && (
        <p>Loading assignments...</p>
      )}

      {!loading && assignments.length === 0 && (
        <p>No assignments added yet.</p>
      )}

      {assignments.map((assignment) => (
        <div key={assignment._id}>
          <h4>{assignment.title}</h4>

          <p>
            Course: {assignment.course}
          </p>

          <p>
            Deadline: {assignment.deadline.slice(0, 10)}
          </p>

          <p>
            Status:{" "}
            {assignment.submitted
              ? "Submitted"
              : "Pending"}
          </p>

          <button
            type="button"
            onClick={() =>
              startEditing(assignment)
            }
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() =>
              toggleSubmitted(assignment)
            }
          >
            {assignment.submitted
              ? "Mark Pending"
              : "Mark Submitted"}
          </button>

          <button
            type="button"
            onClick={() =>
              deleteAssignment(assignment._id)
            }
          >
            Delete
          </button>
        </div>
      ))}
    </section>
  );
}

export default AssignmentTracker;
