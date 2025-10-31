import React, { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function LoginRegister() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login"|"register">("login");
  const [error, setError] = useState("");
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const url = `/api/auth/${mode}`;
      const res = await api.post(url, { username, password });
      localStorage.setItem("token", res.data.token);
      nav("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data ?? "Error");
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "2rem auto" }}>
      <h2>{mode === "login" ? "Login" : "Register"}</h2>
      <form onSubmit={submit}>
        <div>
          <label>Username</label>
          <input value={username} onChange={e => setUsername(e.target.value)} required />
        </div>
        <div>
          <label>Password</label>
          <input value={password} onChange={e => setPassword(e.target.value)} type="password" required />
        </div>
        <button type="submit">{mode === "login" ? "Login" : "Register"}</button>
      </form>
      {error && <p style={{color:'red'}}>{String(error)}</p>}
      <hr />
      <button onClick={() => setMode(m => m === "login" ? "register" : "login")}>
        Switch to {mode === "login" ? "Register" : "Login"}
      </button>
    </div>
  );
}
