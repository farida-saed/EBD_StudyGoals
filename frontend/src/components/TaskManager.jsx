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
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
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
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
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
      const task = await requestTasks(
        editingId ? `/${editingId}` : "",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify({
            title,
            dueDate: form.dueDate || null,
          }),
        }
      );

      setTasks((current) =>
        editingId
          ? current.map((item) =>
              item._id === editingId ? task : item
            )
          : [...current, task]
      );

      resetForm();
    });
  }

  function editTask(task) {
    setEditingId(task._id);

    setForm({
      title: task.title,
      dueDate: task.dueDate?.slice(0, 10) || "",
    });
  }

  function toggleTask(task) {
    runAction(async () => {
      const updated = await requestTasks(`/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({
          completed: !task.completed,
        }),
      });

      setTasks((current) =>
        current.map((item) =>
          item._id === updated._id ? updated : item
        )
      );
    });
  }

  function removeTask(id) {
    runAction(async () => {
      await requestTasks(`/${id}`, {
        method: "DELETE",
      });

      setTasks((current) =>
        current.filter((task) => task._id !== id)
      );

      if (editingId === id) {
        resetForm();
      }
    });
  }

  const completedCount = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingCount = tasks.length - completedCount;

  return (
    <main className="task-manager">

      {/* SIDEBAR */}

      <aside className="task-sidebar">

        <div className="task-brand">
          <span className="task-brand-icon">✳</span>

          <div>
            <strong>StudentPlanner</strong>
            <small>YOUR STUDY SPACE</small>
          </div>
        </div>

        <div className="task-nav-label">
          WORKSPACE
        </div>

        <nav aria-label="Task navigation">

          <Link to="/dashboard" className="task-nav-link">
            Overview
          </Link>

          <span className="task-nav-link active">
            ✦ &nbsp; My Tasks
          </span>

        </nav>

        <div className="task-sidebar-note">
          <span>✦</span>
          <strong>One task at a time.</strong>
          <small>YOU'VE GOT THIS!</small>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <div className="task-main">

        {/* TOP BAR */}

        <div className="task-topbar">

          <span>
            Workspace &nbsp; / &nbsp; My Tasks
          </span>

          <Link to="/dashboard">
            Back to Overview
          </Link>

        </div>

        <div className="task-content">

          {/* PAGE HEADING */}

          <header className="task-heading">

            <span className="task-eyebrow">
              YOUR PERSONAL PLANNER
            </span>

            <h1>
              My Tasks<span>.</span>
            </h1>

            <p>
              Stay organized, manage your to-dos,
              and celebrate every completed task.
            </p>

          </header>

          {/* STATISTICS CARDS */}

          <section
            className="task-stats"
            aria-label="Task statistics"
          >

            <div className="task-stat total">
              <span>Total Tasks</span>

              <strong>
                {tasks.length}
              </strong>

              <small>
                Tasks on your list
              </small>
            </div>

            <div className="task-stat pending">
              <span>Pending</span>

              <strong>
                {pendingCount}
              </strong>

              <small>
                Tasks left to complete
              </small>
            </div>

            <div className="task-stat completed">
              <span>Completed</span>

              <strong>
                {completedCount}
              </strong>

              <small>
                Tasks you've finished
              </small>
            </div>

          </section>

          {/* ADD NEW TASK */}

          <section className="task-form-card">

            <div className="task-section-eyebrow">
              PLAN YOUR DAY
            </div>

            <h2>
              {editingId
                ? "Edit Task"
                : "Add a New Task"}
            </h2>

            <form onSubmit={saveTask}>

              <fieldset disabled={saving || loading}>

                <label>
                  Task title

                  <input
                    required
                    placeholder="e.g. Finish EBD project"
                    value={form.title}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        title: event.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Due date

                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        dueDate: event.target.value,
                      })
                    }
                  />
                </label>

                <div className="task-form-actions">

                  <button
                    className="task-primary"
                    type="submit"
                  >
                    {editingId
                      ? "Save Changes"
                      : "+ Add Task"}
                  </button>

                  {editingId && (
                    <button
                      className="task-secondary"
                      type="button"
                      onClick={resetForm}
                    >
                      Cancel
                    </button>
                  )}

                </div>

              </fieldset>

            </form>

          </section>

          {/* ERROR MESSAGE */}

          {error && (
            <p
              className="task-message task-error"
              role="alert"
            >
              {error}
            </p>
          )}

          {/* TASK LIST */}

          <section className="task-list-section">

            <div className="task-list-heading">

              <div>

                <span className="task-section-eyebrow">
                  STAY ON TRACK
                </span>

                <h2>
                  My Task List
                </h2>

              </div>

              <span className="task-count">
                {tasks.length}{" "}
                {tasks.length === 1
                  ? "TASK"
                  : "TASKS"}
              </span>

            </div>

            {/* LOADING STATE */}

            {loading ? (
              <p className="task-message">
                Loading tasks...
              </p>
            ) : tasks.length === 0 && !error ? (
              <div className="task-empty">

                <span>✦</span>

                <h3>
                  No tasks yet
                </h3>

                <p>
                  Add your first task using
                  the form above.
                </p>

              </div>
            ) : null}

            {/* SAVED TASKS */}

            <ul className="task-list">

              {tasks.map((task) => (

                <li
                  className={`task-item${
                    task.completed
                      ? " is-complete"
                      : ""
                  }`}
                  key={task._id}
                >

                  <label className="task-item-title">

                    <input
                      type="checkbox"
                      checked={task.completed}
                      disabled={saving}
                      onChange={() =>
                        toggleTask(task)
                      }
                    />

                    <span>
                      {task.title}
                    </span>

                  </label>

                  <div className="task-item-right">

                    <span
                      className={`task-status ${
                        task.completed
                          ? "done"
                          : "todo"
                      }`}
                    >
                      {task.completed
                        ? "Completed"
                        : "Pending"}
                    </span>

                    {task.dueDate && (
                      <span className="task-due">
                        Due{" "}
                        {task.dueDate.slice(0, 10)}
                      </span>
                    )}

                    <button
                      type="button"
                      className="task-edit"
                      disabled={saving}
                      onClick={() =>
                        editTask(task)
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="task-delete"
                      disabled={saving}
                      onClick={() =>
                        removeTask(task._id)
                      }
                    >
                      Delete
                    </button>

                  </div>

                </li>

              ))}

            </ul>

          </section>

        </div>

      </div>

    </main>
  );
}