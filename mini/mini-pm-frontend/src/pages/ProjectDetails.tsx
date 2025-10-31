import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";

interface Task {
  id: number;
  title: string;
  dueDate?: string;
  completed: boolean;
}

interface Project {
  id: number;
  title: string;
  description?: string;
}

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  const load = async () => {
    const res = await api.get(`/api/projects/${id}`);
    setProject(res.data.project);
    setTasks(res.data.tasks);
  };

  useEffect(() => {
    load();
  }, [id]);

  const addTask = async () => {
    if (!title) return;
    await api.post(`/api/projects/${id}/tasks`, { title, dueDate });
    setTitle("");
    setDueDate("");
    load();
  };

  const toggleComplete = async (task: Task) => {
    await api.put(`/api/tasks/${task.id}`, { ...task, completed: !task.completed });
    load();
  };

  const deleteTask = async (taskId: number) => {
    await api.delete(`/api/tasks/${taskId}`);
    load();
  };

  return (
    <div className="p-5">
      <Link to="/dashboard" className="text-blue-500">&larr; Back</Link>
      {project && (
        <div>
          <h2 className="text-2xl mt-3">{project.title}</h2>
          <p className="text-gray-600">{project.description}</p>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <input
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="border p-2 rounded"
        />
        <button onClick={addTask} className="bg-green-500 text-white px-3 py-1 rounded">
          Add Task
        </button>
      </div>

      <ul className="mt-6 space-y-2">
        {tasks.map((t) => (
          <li key={t.id} className="border rounded p-3 flex justify-between items-center">
            <div>
              <p
                className={`cursor-pointer ${t.completed ? "line-through text-gray-400" : ""}`}
                onClick={() => toggleComplete(t)}
              >
                {t.title}
              </p>
              {t.dueDate && <small className="text-gray-500">Due: {t.dueDate}</small>}
            </div>
            <button
              onClick={() => deleteTask(t.id)}
              className="bg-red-400 text-white px-2 py-1 rounded"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
