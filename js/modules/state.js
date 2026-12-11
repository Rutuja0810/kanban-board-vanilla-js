import { loadTasks, saveTasks } from "./storage.js";
import { parseDueDate } from "./dates.js";
import { normalizeLabels } from "./labels.js";
import { normalizePriority } from "./priorities.js";
import { notify } from "./notifications.js";

let tasks = [];
let lastSavedSnapshot = null;
let storageAvailable = true;

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function serialize(taskList) {
  return JSON.stringify(taskList);
}

function persistIfChanged() {
  const snapshot = serialize(tasks);
  if (snapshot === lastSavedSnapshot) return;

  const saved = saveTasks(tasks);
  if (saved) {
    lastSavedSnapshot = snapshot;
    return;
  }

  storageAvailable = false;
  notify(
    "error",
    "Unable to save tasks to local storage. Your changes may be lost when you close this page."
  );
}

export function initState() {
  tasks = loadTasks();
  lastSavedSnapshot = serialize(tasks);
  storageAvailable = true;
}

export function getTasks() {
  return tasks;
}

export function getTaskById(id) {
  return tasks.find((task) => task.id === id) ?? null;
}

export function getTaskCountByStatus(status) {
  return tasks.filter((task) => task.status === status).length;
}

export function createTask({
  title,
  description,
  color,
  status,
  priority,
  dueDate,
  labels,
}) {
  const now = new Date().toISOString();
  const task = {
    id: generateId(),
    title,
    description: description ?? "",
    color,
    status,
    priority: normalizePriority(priority),
    dueDate: dueDate ? parseDueDate(dueDate) : null,
    labels: normalizeLabels(labels),
    createdAt: now,
    updatedAt: now,
  };

  tasks.push(task);
  persistIfChanged();
  return task;
}

export function updateTask(id, payload) {
  const task = getTaskById(id);
  if (!task) return null;

  task.title = payload.title;
  task.description = payload.description ?? "";
  task.color = payload.color;
  task.priority = normalizePriority(payload.priority);
  task.dueDate = payload.dueDate ? parseDueDate(payload.dueDate) : null;
  task.labels = normalizeLabels(payload.labels);
  task.updatedAt = new Date().toISOString();

  persistIfChanged();
  return task;
}

export function updateTaskStatus(id, status) {
  const task = getTaskById(id);
  if (!task) return null;
  if (task.status === status) return task;

  task.status = status;
  task.updatedAt = new Date().toISOString();
  persistIfChanged();
  return task;
}

export function deleteTask(id) {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return false;

  tasks.splice(index, 1);
  persistIfChanged();
  return true;
}

export function isStorageAvailable() {
  return storageAvailable;
}