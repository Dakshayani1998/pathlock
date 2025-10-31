import axios from "axios";
import type { TaskItem } from "./type";

const BASE = (import.meta.env.VITE_API_BASE as string) || "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE,
  headers: { "Content-Type": "application/json" },
  // If using https dev cert, you may need to allow insecure on client side tools (Postman).
});

export const getTasks = async (): Promise<TaskItem[]> => {
  const res = await api.get<TaskItem[]>("/tasks");
  return res.data;
};

export const createTask = async (description: string): Promise<TaskItem> => {
  const res = await api.post<TaskItem>("/tasks", { description });
  return res.data;
};

export const updateTask = async (id: string, task: Partial<TaskItem>): Promise<void> => {
  await api.put(`/tasks/${id}`, task);
};

export const deleteTask = async (id: string): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};
