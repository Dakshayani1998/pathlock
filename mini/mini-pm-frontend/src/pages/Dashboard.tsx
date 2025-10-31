import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import "../styles.css"; // Import your main CSS file

interface Project {
  id: number;
  title: string;
  description?: string;
}

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();

  const loadProjects = async () => {
    try {
      const res = await api.get("/api/projects");
      setProjects(res.data);
    } catch (err: any) {
      console.error("Failed to load projects", err);
      if (err?.response?.status === 401) navigate("/");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    loadProjects();
  }, []);

  const createProject = async () => {
    if (!title.trim()) return;
    try {
      await api.post("/api/projects", { title, description });
      setTitle("");
      setDescription("");
      loadProjects();
    } catch (err) {
      console.error("Failed to create project", err);
    }
  };

  const deleteProject = async (id: number) => {
    try {
      await api.delete(`/api/projects/${id}`);
      loadProjects();
    } catch (err) {
      console.error("Failed to delete project", err);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1 className="dashboard-title">Project Dashboard</h1>
        <button onClick={logout} className="logout-btn">
          Logout
        </button>
      </header>

      <section className="create-section">
        <input
          type="text"
          placeholder="Project Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input-field"
        />
        <input
          type="text"
          placeholder="Project Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="input-field"
        />
        <button onClick={createProject} className="add-btn">
          + Add Project
        </button>
      </section>

      <section className="project-list">
        {projects.length === 0 ? (
          <p className="empty-text">No projects yet. Create one!</p>
        ) : (
          <ul className="projects-grid">
            {projects.map((p) => (
              <li key={p.id} className="project-card">
                <div className="project-content">
                  <h3 className="project-title">{p.title}</h3>
                  <p className="project-desc">
                    {p.description || "No description provided."}
                  </p>
                </div>
                <div className="project-actions">
                  <Link to={`/projects/${p.id}`} className="view-btn">
                    View Tasks →
                  </Link>
                  <button
                    onClick={() => deleteProject(p.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
