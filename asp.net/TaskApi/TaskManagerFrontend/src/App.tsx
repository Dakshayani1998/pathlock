import React, { useEffect, useState } from "react";
import "./App.css";
import type { TaskItem } from "./type";
import { getTasks, createTask, updateTask, deleteTask } from "./api";

type Filter = "all" | "active" | "completed";

const LOCAL_KEY = "task_manager_tasks_v1";

function saveLocal(tasks: TaskItem[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(tasks));
  } catch {}
}

function loadLocal(): TaskItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as TaskItem[];
  } catch {
    return [];
  }
}

function App() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  // Load tasks: try API, fallback to localStorage
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getTasks()
      .then((data) => {
        if (!mounted) return;
        setTasks(data);
        saveLocal(data);
        setError(null);
      })
      .catch(() => {
        const local = loadLocal();
        setTasks(local);
        setError("Using local data (API unreachable).");
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  // Filtering
  const filtered = tasks.filter((t) => {
    if (filter === "all") return true;
    return filter === "active" ? !t.isCompleted : t.isCompleted;
  });

  // Add new task
  const handleAdd = async () => {
    const title = newTitle.trim();
    const desc = newDesc.trim();
    if (!title || !desc) return;

    const fullDescription = `${title} - ${desc}`; // combine both for backend
    setLoading(true);

    try {
      const created = await createTask(fullDescription);
      const next = [...tasks, created];
      setTasks(next);
      saveLocal(next);
      setNewTitle("");
      setNewDesc("");
      setError(null);
    } catch (e) {
      // fallback local add
      const fallback: TaskItem = {
        id: "local-" + Date.now(),
        description: fullDescription,
        isCompleted: false,
      };
      const next = [...tasks, fallback];
      setTasks(next);
      saveLocal(next);
      setNewTitle("");
      setNewDesc("");
      setError("Failed to create on server — saved locally.");
    } finally {
      setLoading(false);
    }
  };

  // Toggle complete
  const toggle = async (t: TaskItem) => {
    const updated = { ...t, isCompleted: !t.isCompleted };
    setTasks((prev) => prev.map((p) => (p.id === t.id ? updated : p)));
    saveLocal(tasks.map((p) => (p.id === t.id ? updated : p)));

    try {
      await updateTask(t.id, {
        description: updated.description,
        isCompleted: updated.isCompleted,
      });
      setError(null);
    } catch {
      setError("Failed to update server; change kept locally.");
    }
  };

  // Delete
  const remove = async (id: string) => {
    const next = tasks.filter((t) => t.id !== id);
    setTasks(next);
    saveLocal(next);
    try {
      await deleteTask(id);
      setError(null);
    } catch {
      setError("Failed to delete on server; deletion kept locally.");
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Task Manager</h1>
        <p className="subtitle">Manage your tasks easily</p>
      </header>

      <section className="new-task">
        <input
          className="input"
          placeholder="Task title..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          disabled={loading}
        />
        <input
          className="input"
          placeholder="Task description..."
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAdd();
          }}
          disabled={loading}
        />
        <button
          className="btn"
          onClick={handleAdd}
          disabled={!newTitle.trim() || !newDesc.trim() || loading}
        >
          Add
        </button>
      </section>

      <section className="controls">
        <div className="filters">
          <button
            className={filter === "all" ? "filter active" : "filter"}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={filter === "active" ? "filter active" : "filter"}
            onClick={() => setFilter("active")}
          >
            Active
          </button>
          <button
            className={filter === "completed" ? "filter active" : "filter"}
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
        </div>
        <div className="info">
          {loading ? <span>Loading…</span> : <span>{tasks.length} total</span>}
          {error && <span className="error"> · {error}</span>}
        </div>
      </section>

      <main className="task-list">
        {filtered.length === 0 ? (
          <div className="empty">No tasks here — add one above.</div>
        ) : (
          <ul>
            {filtered.map((t) => (
              <li key={t.id} className={t.isCompleted ? "task completed" : "task"}>
                <label className="task-left">
                  <input
                    type="checkbox"
                    checked={t.isCompleted}
                    onChange={() => toggle(t)}
                  />
                  <span className="desc">{t.description}</span>
                </label>
                <div className="task-right">
                  <button
                    className="btn small"
                    onClick={() => toggle(t)}
                  >
                    {t.isCompleted ? "Undo" : "Done"}
                  </button>
                  <button
                    className="btn small danger"
                    onClick={() => remove(t.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <footer className="footer">
        <small>Track your active and completed tasks.</small>
      </footer>
    </div>
  );
}

export default App;
