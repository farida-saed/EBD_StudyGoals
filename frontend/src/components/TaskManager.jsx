import "./TaskManager.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const TASKS_URL = "http://localhost:3000/api/tasks";
const emptyForm = { title: "", dueDate: "" };

async function requestTasks(path = "", options = {}) {
  const response = await fetch(`${TASKS_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      ...(options.body ? { "Content-Type": "application/json" } : {})
    }
  });

  if (response.status === 401) {
    throw new Error("Please sign in again to access your tasks.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || "The task request failed.");
  }

  return data;
}

export default function TaskManager() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    requestTasks("", { signal: controller.signal })
      .then(setTasks)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function runAction(action) {
    setSaving(true);
    setError("");

    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function saveTask(event) {
    event.preventDefault();

    const title = form.title.trim();
    if (!title) {
      setError("Enter a task title.");
      return;
    }

    runAction(async () => {
      const task = await requestTasks(editingId ? `/${editingId}` : "", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify({ title, dueDate: form.dueDate || null })
      });

      setTasks((current) =>
        editingId
          ? current.map((item) => (item._id === editingId ? task : item))
          : [...current, task]
      );
      resetForm();
    });
  }

  function editTask(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      dueDate: task.dueDate?.slice(0, 10) || ""
    });
  }

  function toggleTask(task) {
    runAction(async () => {
      const updated = await requestTasks(`/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: !task.completed })
      });

      setTasks((current) =>
        current.map((item) => (item._id === updated._id ? updated : item))
      );
    });
  }

  function removeTask(id) {
    runAction(async () => {
      await requestTasks(`/${id}`, { method: "DELETE" });
      setTasks((current) => current.filter((task) => task._id !== id));
      if (editingId === id) resetForm();
    });
  }

  return (
    <main className="task-manager">
      <Link to="/">Back to dashboard</Link>
      <h1>My Tasks</h1>

      <form onSubmit={saveTask}>
        <fieldset disabled={saving || loading}>
          <legend>{editingId ? "Edit task" : "Add a task"}</legend>

          <label>
            Task title{" "}
            <input
              required
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
            />
          </label>{" "}

          <label>
            Due date{" "}
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) =>
                setForm({ ...form, dueDate: event.target.value })
              }
            />
          </label>{" "}

          <button type="submit">
            {editingId ? "Save changes" : "Add task"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel
            </button>
          )}
        </fieldset>
      </form>

      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading tasksâ€¦</p>}
      {!loading && !error && tasks.length === 0 && <p>No tasks yet.</p>}

      <ul>
        {tasks.map((task) => (
          <li key={task._id}>
            <label>
              <input
                type="checkbox"
                checked={task.completed}
                disabled={saving}
                onChange={() => toggleTask(task)}
              />{" "}
              {task.title}
            </label>
            {task.dueDate && <span> Â· Due {task.dueDate.slice(0, 10)}</span>}{" "}
            <button type="button" disabled={saving} onClick={() => editTask(task)}>
              Edit
            </button>{" "}
            <button
              type="button"
              disabled={saving}
              onClick={() => removeTask(task._id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}

