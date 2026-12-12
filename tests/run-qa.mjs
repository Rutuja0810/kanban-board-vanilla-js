/**
 * Pure-logic QA tests (no npm). Run from project root:
 *   node tests/run-qa.mjs
 */
import {
  addDays,
  parseDueDate,
  isTaskOverdue,
  matchesDueDateFilter,
  getWeekBoundsSundaySaturday,
} from "../js/modules/dates.js";
import { loadTasks, saveTasks, STORAGE_KEY } from "../js/modules/storage.js";
import {
  normalizeLabels,
  sanitizeLabelsForSave,
  createLabel,
} from "../js/modules/labels.js";
import { normalizePriority, priorityRank } from "../js/modules/priorities.js";
import {
  initState,
  createTask,
  updateTaskStatus,
  deleteTask,
  getTaskById,
} from "../js/modules/state.js";
function doesTaskMatchSearch(task, rawQuery) {
  const normalizedQuery = rawQuery.trim().toLowerCase();
  if (!normalizedQuery) return true;
  const haystack = [
    task.title,
    task.description,
    ...(task.labels ?? []).map((label) => label.name),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(normalizedQuery);
}

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (!condition) {
    failed += 1;
    console.error(`FAIL: ${message}`);
    return;
  }
  passed += 1;
}

const sampleTask = {
  title: "Build API",
  description: "Use REST",
  status: "todo",
  priority: "high",
  dueDate: "2026-12-20",
  labels: [{ id: "l1", name: "Backend", color: "blue" }],
};

// --- dates ---
assert(parseDueDate("2026-02-29") === null, "invalid leap day rejected");
assert(parseDueDate("2024-02-29") === "2024-02-29", "valid leap day accepted");
assert(parseDueDate("2026-13-01") === null, "invalid month rejected");

const today = "2026-06-15"; // Monday
assert(
  isTaskOverdue({ dueDate: "2026-06-14", status: "todo" }, today),
  "yesterday is overdue"
);
assert(
  !isTaskOverdue({ dueDate: today, status: "todo" }, today),
  "today is not overdue"
);
assert(
  !isTaskOverdue({ dueDate: "2026-06-14", status: "done" }, today),
  "done tasks never overdue"
);

assert(
  matchesDueDateFilter({ dueDate: null, status: "todo" }, "none", today),
  "none filter matches missing due date"
);
assert(
  matchesDueDateFilter({ dueDate: today, status: "todo" }, "today", today),
  "today filter matches today"
);
assert(
  matchesDueDateFilter(
    { dueDate: addDays(today, 1), status: "todo" },
    "tomorrow",
    today
  ),
  "tomorrow filter matches tomorrow"
);

const weekEnd = getWeekBoundsSundaySaturday(today).end;
const midWeek = addDays(today, 2);
if (midWeek > addDays(today, 1) && midWeek <= weekEnd) {
  assert(
    matchesDueDateFilter({ dueDate: midWeek, status: "todo" }, "this-week", today),
    "this-week filter matches mid-week future date"
  );
}

assert(
  matchesDueDateFilter(
    { dueDate: addDays(weekEnd, 1), status: "todo" },
    "upcoming",
    today
  ),
  "upcoming filter matches after week end"
);

// --- labels ---
assert(createLabel("  ", "blue") === null, "empty label rejected");
assert(createLabel("A".repeat(31), "blue") === null, "long label rejected");
const dupes = sanitizeLabelsForSave([
  { id: "1", name: "Dev", color: "blue" },
  { id: "2", name: " dev ", color: "red" },
]);
assert(dupes.length === 1, "duplicate labels deduped case-insensitively");

// --- priorities ---
assert(normalizePriority(undefined) === "medium", "missing priority defaults medium");
assert(priorityRank("high") > priorityRank("low"), "priority rank order");

// --- search ---
assert(
  doesTaskMatchSearch(sampleTask, "build"),
  "search is case-insensitive on title"
);
assert(
  doesTaskMatchSearch(sampleTask, "rest"),
  "search matches description"
);
assert(
  doesTaskMatchSearch(sampleTask, "backend"),
  "search matches label name"
);
assert(
  !doesTaskMatchSearch(sampleTask, "  nomatch  "),
  "search handles trim and no-result"
);

// --- storage ---
const memory = new Map();
globalThis.localStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
  removeItem: (key) => memory.delete(key),
};

assert(loadTasks().length === 0, "missing storage key returns empty array");
memory.set(STORAGE_KEY, "{not-json");
assert(loadTasks().length === 0, "invalid JSON returns empty array");
memory.set(STORAGE_KEY, JSON.stringify({ not: "array" }));
assert(loadTasks().length === 0, "non-array JSON returns empty array");

const legacy = [
  {
    id: "t-legacy",
    title: "Legacy",
    color: "bg-yellow-100",
    status: "todo",
    createdAt: "2020-01-01T00:00:00.000Z",
    updatedAt: "2020-01-01T00:00:00.000Z",
  },
];
memory.set(STORAGE_KEY, JSON.stringify(legacy));
const loadedLegacy = loadTasks();
assert(loadedLegacy.length === 1, "legacy task without optional fields loads");
assert(loadedLegacy[0].description === "", "legacy missing description coerced");
assert(loadedLegacy[0].priority === "medium", "legacy priority defaulted");

memory.set(
  STORAGE_KEY,
  JSON.stringify([
    {
      id: "bad-date",
      title: "X",
      description: "",
      color: "bg-yellow-100",
      status: "todo",
      dueDate: "2026-99-99",
      createdAt: "2020-01-01T00:00:00.000Z",
      updatedAt: "2020-01-01T00:00:00.000Z",
    },
  ])
);
assert(loadTasks()[0]?.dueDate === null, "invalid due date stored as null");

assert(saveTasks(loadedLegacy) === true, "saveTasks succeeds with mock storage");

// --- task status workflow (state) ---
memory.clear();
initState();

const workflowTask = createTask({
  title: "Workflow task",
  description: "",
  color: "bg-yellow-100",
  status: "todo",
  priority: "medium",
  dueDate: null,
  labels: [],
});

assert(
  updateTaskStatus(workflowTask.id, "inprogress")?.status === "inprogress",
  "status: todo to inprogress"
);
assert(
  updateTaskStatus(workflowTask.id, "done")?.status === "done",
  "status: inprogress to done"
);
assert(
  updateTaskStatus(workflowTask.id, "todo")?.status === "todo",
  "status: done reopens to todo"
);
assert(deleteTask(workflowTask.id) === true, "deleteTask returns true");
assert(getTaskById(workflowTask.id) === null, "deleted task is removed from state");

console.log(`\nQA summary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);