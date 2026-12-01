import { useState } from "react";

function AssignmentTracker({ onBack }) {
  const [assignments, setAssignments] = useState([]);
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [deadline, setDeadline] = useState("");

  function addAssignment(event) {
    event.preventDefault();

    const assignment = {
      id: Date.now(),
      title,
      course,
      deadline,
      submitted: false
    };

    setAssignments([...assignments, assignment]);
    setTitle("");
    setCourse("");
    setDeadline("");
  }

  function toggleSubmitted(id) {
    setAssignments(assignments.map((assignment) =>
      assignment.id === id
        ? { ...assignment, submitted: !assignment.submitted }
        : assignment
    ));
  }

  function deleteAssignment(id) {
    setAssignments(assignments.filter((assignment) => assignment.id !== id));
  }

  return (
    <section className="assignment-tracker">
      <button type="button" onClick={onBack}>Back to Overview</button>
      <h2>Assignment Tracker</h2>
      <p>Organize your assignments and never miss a deadline.</p>

      <form onSubmit={addAssignment}>
        <input
          placeholder="Assignment title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
        <input
          placeholder="Course"
          value={course}
          onChange={(event) => setCourse(event.target.value)}
          required
        />
        <input
          type="date"
          value={deadline}
          onChange={(event) => setDeadline(event.target.value)}
          required
        />
        <button type="submit">Add Assignment</button>
      </form>

      <h3>My Assignments</h3>

      {assignments.length === 0 && <p>No assignments added yet.</p>}

      {assignments.map((assignment) => (
        <div key={assignment.id}>
          <h4>{assignment.title}</h4>
          <p>Course: {assignment.course}</p>
          <p>Deadline: {assignment.deadline}</p>
          <p>Status: {assignment.submitted ? "Submitted" : "Pending"}</p>

          <button type="button" onClick={() => toggleSubmitted(assignment.id)}>
            {assignment.submitted ? "Mark Pending" : "Mark Submitted"}
          </button>

          <button type="button" onClick={() => deleteAssignment(assignment.id)}>
            Delete
          </button>
        </div>
      ))}
    </section>
  );
}

export default AssignmentTracker;
