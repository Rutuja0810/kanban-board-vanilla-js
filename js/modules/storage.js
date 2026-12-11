import { parseDueDate } from "./dates.js";
import { normalizeLabels } from "./labels.js";
import { normalizePriority } from "./priorities.js";

export const STORAGE_KEY = "kanban_tasks";

const VALID_STATUSES = new Set(["todo", "inprogress", "done"]);

function normalizeTask(task) {
  if (!task || typeof task !== "object") return null;
  if (typeof task.id !== "string" || !task.id) return null;
  if (typeof task.title !== "string") return null;
  const description =
    typeof task.description === "string" ? task.description : "";
  if (typeof task.color !== "string" || !task.color) return null;
  if (!VALID_STATUSES.has(task.status)) return null;
  if (typeof task.createdAt !== "string" || !task.createdAt) return null;
  if (typeof task.updatedAt !== "string" || !task.updatedAt) return null;

  const dueDate =
    task.dueDate === null || task.dueDate === undefined || task.dueDate === ""
      ? null
      : parseDueDate(String(task.dueDate));

  return {
    id: task.id,
    title: task.title,
    description,
    color: task.color,
    status: task.status,
    priority: normalizePriority(task.priority),
    dueDate,
    labels: normalizeLabels(task.labels),
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export function loadTasks() {
  try {
    if (typeof localStorage === "undefined") return [];

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const tasks = [];
    for (const entry of parsed) {
      const task = normalizeTask(entry);
      if (task) tasks.push(task);
    }
    return tasks;
  } catch {
    return [];
  }
}

export function saveTasks(tasks) {
  try {
    if (typeof localStorage === "undefined") return false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}