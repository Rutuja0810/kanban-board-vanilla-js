/** Local calendar date helpers (YYYY-MM-DD, no UTC shift). */

export function toLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDueDate(value) {
  if (!value || typeof value !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return value;
}

export function formatDueDateDisplay(dueDate) {
  if (!dueDate) return "";
  const [year, month, day] = dueDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function addDays(dateStr, days) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

/** Sunday–Saturday week containing the given local date. */
export function getWeekBoundsSundaySaturday(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const start = new Date(year, month - 1, day - date.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return {
    start: toLocalDateString(start),
    end: toLocalDateString(end),
  };
}

export function isTaskOverdue(task, todayStr = toLocalDateString()) {
  if (!task?.dueDate || task.status === "done") return false;
  return task.dueDate < todayStr;
}

export function matchesDueDateFilter(task, filter, todayStr = toLocalDateString()) {
  const due = task.dueDate;

  switch (filter) {
    case "all":
      return true;
    case "none":
      return !due;
    case "overdue":
      return Boolean(due) && task.status !== "done" && due < todayStr;
    case "today":
      return due === todayStr;
    case "tomorrow":
      return due === addDays(todayStr, 1);
    case "this-week": {
      if (!due) return false;
      const tomorrow = addDays(todayStr, 1);
      const { end } = getWeekBoundsSundaySaturday(todayStr);
      return due > tomorrow && due <= end;
    }
    case "upcoming": {
      if (!due) return false;
      const { end } = getWeekBoundsSundaySaturday(todayStr);
      return due > end;
    }
    default:
      return true;
  }
}