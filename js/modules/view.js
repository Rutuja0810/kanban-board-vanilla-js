import { matchesDueDateFilter, toLocalDateString } from "./dates.js";
import { normalizePriority, priorityRank } from "./priorities.js";
import { getTasks } from "./state.js";

const defaultView = {
  search: "",
  priority: "all",
  dueFilter: "all",
  sort: "default",
};

let viewState = { ...defaultView };

export function getViewState() {
  return { ...viewState };
}

export function setViewState(partial) {
  viewState = { ...viewState, ...partial };
}

export function resetViewState() {
  viewState = { ...defaultView };
}

function normalizeSearch(query) {
  return query.trim().toLowerCase();
}

function taskMatchesSearch(task, normalizedQuery) {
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

/** Exported for QA tests — does not mutate state. */
export function doesTaskMatchSearch(task, rawQuery) {
  return taskMatchesSearch(task, normalizeSearch(rawQuery));
}

function taskMatchesPriority(task) {
  if (viewState.priority === "all") return true;
  return normalizePriority(task.priority) === viewState.priority;
}

function taskMatchesDueFilter(task, todayStr) {
  return matchesDueDateFilter(task, viewState.dueFilter, todayStr);
}

function compareStable(a, b) {
  return a._index - b._index;
}

function sortColumnTasks(tasks, sortKey) {
  const withIndex = tasks.map((task, index) => ({ ...task, _index: index }));

  switch (sortKey) {
    case "due-asc":
      withIndex.sort((a, b) => {
        const aDue = a.dueDate;
        const bDue = b.dueDate;
        if (!aDue && !bDue) return compareStable(a, b);
        if (!aDue) return 1;
        if (!bDue) return -1;
        if (aDue !== bDue) return aDue < bDue ? -1 : 1;
        return compareStable(a, b);
      });
      break;
    case "due-desc":
      withIndex.sort((a, b) => {
        const aDue = a.dueDate;
        const bDue = b.dueDate;
        if (!aDue && !bDue) return compareStable(a, b);
        if (!aDue) return 1;
        if (!bDue) return -1;
        if (aDue !== bDue) return aDue > bDue ? -1 : 1;
        return compareStable(a, b);
      });
      break;
    case "priority-desc":
      withIndex.sort((a, b) => {
        const diff = priorityRank(b.priority) - priorityRank(a.priority);
        return diff !== 0 ? diff : compareStable(a, b);
      });
      break;
    case "priority-asc":
      withIndex.sort((a, b) => {
        const diff = priorityRank(a.priority) - priorityRank(b.priority);
        return diff !== 0 ? diff : compareStable(a, b);
      });
      break;
    case "created-desc":
      withIndex.sort((a, b) => {
        if (a.createdAt !== b.createdAt) {
          return a.createdAt > b.createdAt ? -1 : 1;
        }
        return compareStable(a, b);
      });
      break;
    case "created-asc":
      withIndex.sort((a, b) => {
        if (a.createdAt !== b.createdAt) {
          return a.createdAt < b.createdAt ? -1 : 1;
        }
        return compareStable(a, b);
      });
      break;
    case "title-asc":
      withIndex.sort((a, b) => {
        const diff = a.title.localeCompare(b.title, undefined, {
          sensitivity: "base",
        });
        return diff !== 0 ? diff : compareStable(a, b);
      });
      break;
    case "title-desc":
      withIndex.sort((a, b) => {
        const diff = b.title.localeCompare(a.title, undefined, {
          sensitivity: "base",
        });
        return diff !== 0 ? diff : compareStable(a, b);
      });
      break;
    default:
      break;
  }

  return withIndex.map(({ _index, ...task }) => task);
}

export function getVisibleTasksByColumn() {
  const todayStr = toLocalDateString();
  const normalizedQuery = normalizeSearch(viewState.search);
  const allTasks = getTasks();

  const filtered = allTasks.filter(
    (task) =>
      taskMatchesSearch(task, normalizedQuery) &&
      taskMatchesPriority(task) &&
      taskMatchesDueFilter(task, todayStr)
  );

  const columns = {
    todo: [],
    inprogress: [],
    done: [],
  };

  for (const task of filtered) {
    if (columns[task.status]) {
      columns[task.status].push(task);
    }
  }

  for (const status of Object.keys(columns)) {
    columns[status] = sortColumnTasks(columns[status], viewState.sort);
  }

  const hasNarrowingFilters =
    normalizedQuery.length > 0 ||
    viewState.priority !== "all" ||
    viewState.dueFilter !== "all";

  return {
    columns,
    visibleCount: filtered.length,
    totalCount: allTasks.length,
    hasNarrowingFilters,
    hasActiveSort: viewState.sort !== "default",
  };
}

export function isViewFilterActive() {
  const normalizedQuery = normalizeSearch(viewState.search);
  return (
    normalizedQuery.length > 0 ||
    viewState.priority !== "all" ||
    viewState.dueFilter !== "all"
  );
}