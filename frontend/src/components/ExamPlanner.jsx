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
      return String(a.time || "").localeCompare(String(b.time || ""));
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
        throw new Error(data.message || "Unable to load exams yet.");
      }
      setExams(sortExamsChronologically(Array.isArray(data) ? data : []));
      setStatusMessage("");
    } catch (err) {
      setStatusMessage(
        "Could not load saved exams yet. Make sure the backend server and login are running."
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!course.trim() || !date || !time.trim() || !location.trim()) return;

    const examData = {
      course: course.trim(),
      date,
      time: time.trim(),
      location: location.trim(),
    };

    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(examData),
      });

      const savedExam = await response.json();
      if (!response.ok) {
        throw new Error(savedExam.message || "Could not save exam.");
      }

      if (editingId) {
        setExams((prev) =>
          sortExamsChronologically(
            prev.map((item) => (item._id === editingId ? savedExam : item))
          )
        );
      } else {
        setExams((prev) => sortExamsChronologically([...prev, savedExam]));
      }

      setStatusMessage("");
      resetForm();
    } catch (err) {
      setStatusMessage(
        "Could not save exam to database yet. Make sure the backend server and login are connected."
      );
    }
  };

  const handleEdit = (exam) => {
    setEditingId(exam._id);
    setCourse(exam.course || "");
    setDate(String(exam.date || "").slice(0, 10));
    setTime(exam.time || "");
    setLocation(exam.location || "");
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Could not delete exam.");
      }

      setExams((prev) => prev.filter((item) => item._id !== id));
      if (editingId === id) {
        resetForm();
      }
      setStatusMessage("");
    } catch (err) {
      setStatusMessage("Could not delete exam right now.");
    }
  };

  return (
    <div className="exam-planner">
      <button type="button" className="back-button" onClick={onBack}>
        ← Back to Overview
      </button>

      <section className="exam-hero">
        <div>
          <span className="eyebrow">SPACE 04 • EXAM PLANNER</span>
          <h2>Stay one step ahead of exam day.</h2>
          <p>
            Add your upcoming exams, track room locations, and keep every exam
            date organized in chronological order.
          </p>
        </div>
        <div className="exam-count-badge">
          {exams.length} {exams.length === 1 ? "Upcoming Exam" : "Upcoming Exams"}
        </div>
      </section>

      {statusMessage && (
        <div className="exam-status-banner">{statusMessage}</div>
      )}

      <div className="exam-layout">
        <div className="exam-form-card">
          <h3>{editingId ? "Edit Exam" : "Add New Exam"}</h3>
          <form className="exam-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="exam-course">Course Name</label>
              <input
                id="exam-course"
                type="text"
                placeholder="e.g., BINF 503 - Electronic Business"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="exam-date">Exam Date</label>
                <input
                  id="exam-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="exam-time">Exam Time</label>
                <input
                  id="exam-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="exam-location">Location / Room</label>
              <input
                id="exam-location"
                type="text"
                placeholder="e.g., Hall B2 / Room 304"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="primary-exam-btn">
                {editingId ? "Save Changes" : "+ Add Exam"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="secondary-exam-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="exam-list-card">
          <div className="exam-list-header">
            <h3>Upcoming Exams</h3>
            <span>Sorted by date & time</span>
          </div>

          {loading ? (
            <div className="exam-empty-state">
              <p>Loading your exam schedule...</p>
            </div>
          ) : exams.length === 0 ? (
            <div className="exam-empty-state">
              <span className="empty-icon">▤</span>
              <h4>No exams scheduled yet</h4>
              <p>
                Use the form on the left to add your first upcoming exam.
              </p>
            </div>
          ) : (
            <div className="exam-cards">
              {exams.map((exam) => (
                <article className="exam-item" key={exam._id}>
                  <div className="exam-item-main">
                    <h4>{exam.course}</h4>
                    <div className="exam-meta">
                      <span className="exam-pill">
                        📅 {formatDisplayDate(exam.date)}
                      </span>
                      <span className="exam-pill">⏰ {exam.time}</span>
                      <span className="exam-pill">📍 {exam.location}</span>
                    </div>
                  </div>

                  <div className="exam-item-actions">
                    <button
                      type="button"
                      className="edit-exam-btn"
                      onClick={() => handleEdit(exam)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="delete-exam-btn"
                      onClick={() => handleDelete(exam._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ExamPlanner;