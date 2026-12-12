import { openAddModal, openEditModal, openDeleteConfirmModal } from "./modal.js";
import {
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getTaskById,
  getTaskCountByStatus,
} from "./state.js";
import { getVisibleTasksByColumn } from "./view.js";
import { formatDueDateDisplay, isTaskOverdue } from "./dates.js";
import { PRIORITY_META, normalizePriority } from "./priorities.js";
import { getLabelBadgeClass } from "./labels.js";
import { notify } from "./notifications.js";

const STATUSES = ["todo", "inprogress", "done"];

const STATUS_ACTIONS = {
  todo: {
    label: "Start Task",
    icon: "▶",
    target: "inprogress",
    message: "Task moved to In Progress.",
  },
  inprogress: {
    label: "Mark Complete",
    icon: "✓",
    target: "done",
    message: "Task marked complete.",
  },
  done: {
    label: "Reopen Task",
    icon: "↩",
    target: "todo",
    message: "Task reopened in To Do.",
  },
};

function bindNoDrag(button) {
  button.draggable = false;
  button.addEventListener("mousedown", (event) => event.stopPropagation());
}

function updateColumnCounts() {
  for (const status of STATUSES) {
    const badge = document.querySelector(`[data-column-count="${status}"]`);
    if (badge) {
      const count = getTaskCountByStatus(status);
      badge.textContent = String(count);
      badge.setAttribute(
        "aria-label",
        `${count} task${count === 1 ? "" : "s"} in column`
      );
    }
  }
}

function createColumnEmptyState({ trulyEmpty, filteredOut }) {
  const wrapper = document.createElement("div");
  wrapper.dataset.columnEmpty = "true";
  wrapper.className =
    "pointer-events-none select-none rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-3 py-6 text-center";

  const icon = document.createElement("p");
  icon.className = "text-lg mb-1";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = trulyEmpty ? "📝" : "🔍";

  const message = document.createElement("p");
  message.className = "text-xs text-slate-500 leading-relaxed";

  if (trulyEmpty) {
    message.textContent = "No tasks here yet. Use Add Task to create one.";
  } else if (filteredOut) {
    message.textContent = "No matching tasks in this column.";
  } else {
    message.textContent = "No tasks to show.";
  }

  wrapper.append(icon, message);
  return wrapper;
}

export function renderBoard() {
  const dropZones = document.querySelectorAll("[data-drop-zone]");
  dropZones.forEach((zone) => zone.replaceChildren());

  const { columns, visibleCount, totalCount, hasNarrowingFilters } =
    getVisibleTasksByColumn();

  updateColumnCounts();

  for (const status of STATUSES) {
    const zone = document.querySelector(
      `[data-column="${status}"] [data-drop-zone]`
    );
    if (!zone) continue;

    const columnTasks = columns[status];
    const totalInColumn = getTaskCountByStatus(status);

    if (columnTasks.length === 0) {
      zone.appendChild(
        createColumnEmptyState({
          trulyEmpty: totalInColumn === 0,
          filteredOut: totalInColumn > 0 && hasNarrowingFilters,
        })
      );
      continue;
    }

    for (const task of columnTasks) {
      zone.appendChild(createTaskCardElement(task));
    }
  }

  const matchCount = document.getElementById("matchCount");
  const globalEmpty = document.getElementById("globalEmptyState");

  if (matchCount) {
    matchCount.textContent = hasNarrowingFilters
      ? `Showing ${visibleCount} of ${totalCount} tasks`
      : `${totalCount} task${totalCount === 1 ? "" : "s"}`;
  }

  if (globalEmpty) {
    const showGlobal =
      totalCount > 0 && visibleCount === 0 && hasNarrowingFilters;
    globalEmpty.classList.toggle("hidden", !showGlobal);
  }
}

export function createTaskCardElement(task) {
  const overdue = isTaskOverdue(task);
  const priority = normalizePriority(task.priority);
  const priorityMeta = PRIORITY_META[priority];

  const card = document.createElement("article");
  card.className = [
    "task-card group",
    task.color,
    "rounded-xl border border-slate-200/80 p-3 shadow-sm",
    "cursor-grab active:cursor-grabbing transition",
    "hover:shadow-md hover:border-slate-300",
    "focus-within:ring-2 focus-within:ring-indigo-400 focus-within:ring-offset-1",
    "motion-reduce:transition-none motion-reduce:hover:shadow-sm",
    overdue ? "ring-2 ring-red-300 border-red-200" : "",
  ]
    .filter(Boolean)
    .join(" ");
  card.draggable = true;
  card.dataset.taskId = task.id;
  card.setAttribute(
    "aria-label",
    `Task ${task.title}. Priority ${priorityMeta.label}.${overdue ? " Overdue." : ""} Drag to move.`
  );

  const topRow = document.createElement("div");
  topRow.className = "flex items-start justify-between gap-2";

  const titleEl = document.createElement("h3");
  titleEl.className = "text-sm font-semibold text-slate-900 leading-snug flex-1";
  titleEl.textContent = task.title;

  const priorityBadge = document.createElement("span");
  priorityBadge.className = `inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide shrink-0 ${priorityMeta.badgeClass}`;
  priorityBadge.title = `Priority: ${priorityMeta.label}`;

  const priorityDot = document.createElement("span");
  priorityDot.className = `h-1.5 w-1.5 rounded-full ${priorityMeta.dotClass}`;
  priorityDot.setAttribute("aria-hidden", "true");

  const priorityText = document.createElement("span");
  priorityText.textContent = priorityMeta.label;
  priorityBadge.append(priorityDot, priorityText);

  topRow.append(titleEl, priorityBadge);

  const dragHint = document.createElement("p");
  dragHint.className =
    "mt-1 text-[10px] text-slate-400 group-hover:text-slate-500 motion-reduce:hidden";
  dragHint.setAttribute("aria-hidden", "true");
  dragHint.textContent = "Drag card to move";

  const body = document.createElement("div");
  body.className = "mt-2 space-y-2";

  if (task.description) {
    const descEl = document.createElement("p");
    descEl.className = "text-xs text-slate-600 leading-relaxed";
    descEl.textContent = task.description;
    body.appendChild(descEl);
  }

  if (task.dueDate) {
    const dueRow = document.createElement("div");
    dueRow.className = "flex flex-wrap items-center gap-2 text-xs";

    const dueText = document.createElement("span");
    dueText.className = overdue
      ? "font-medium text-red-700"
      : "text-slate-700";
    dueText.textContent = `Due ${formatDueDateDisplay(task.dueDate)}`;
    dueRow.appendChild(dueText);

    if (overdue) {
      const overdueBadge = document.createElement("span");
      overdueBadge.className =
        "rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-red-700";
      overdueBadge.textContent = "Overdue";
      dueRow.appendChild(overdueBadge);
    }

    body.appendChild(dueRow);
  }

  if (task.labels?.length) {
    const labelsWrap = document.createElement("div");
    labelsWrap.className = "flex flex-wrap gap-1";
    labelsWrap.setAttribute("aria-label", "Task labels");

    for (const label of task.labels) {
      const badge = document.createElement("span");
      badge.className = `rounded-full px-1.5 py-0.5 text-[10px] font-medium ${getLabelBadgeClass(label.color)}`;
      badge.textContent = label.name;
      labelsWrap.appendChild(badge);
    }

    body.appendChild(labelsWrap);
  }

  const footer = document.createElement("div");
  footer.className = "mt-3 space-y-2 border-t border-slate-200/80 pt-2";

  const statusAction = STATUS_ACTIONS[task.status];
  if (statusAction) {
    const statusBtn = document.createElement("button");
    statusBtn.type = "button";
    statusBtn.dataset.action = "advance-status";
    statusBtn.className =
      "flex min-h-9 w-full items-center justify-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1.5 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";
    const iconSpan = document.createElement("span");
    iconSpan.setAttribute("aria-hidden", "true");
    iconSpan.textContent = statusAction.icon;

    const labelSpan = document.createElement("span");
    labelSpan.textContent = statusAction.label;

    statusBtn.append(iconSpan, labelSpan);
    bindNoDrag(statusBtn);
    footer.appendChild(statusBtn);
  }

  const actions = document.createElement("div");
  actions.className = "flex gap-2";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.dataset.action = "edit-task";
  editBtn.className =
    "min-h-8 flex-1 rounded-md border border-slate-200 bg-white/80 px-2 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";
  editBtn.textContent = "Edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.dataset.action = "delete-task";
  deleteBtn.className =
    "min-h-8 flex-1 rounded-md border border-slate-200 bg-white/80 px-2 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500";
  deleteBtn.textContent = "Delete";

  bindNoDrag(editBtn);
  bindNoDrag(deleteBtn);
  actions.append(editBtn, deleteBtn);
  footer.appendChild(actions);

  card.append(topRow, dragHint, body, footer);
  return card;
}

export function setupAddTaskButtons() {
  const buttons = document.querySelectorAll('[data-action="add-task"]');

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const column = button.closest("[data-column]");
      const status = column.dataset.column;

      openAddModal({
        triggerElement: button,
        onSave: (payload) => {
          createTask({ ...payload, status });
          renderBoard();
          notify("success", "Task created successfully.");
        },
      });
    });
  });
}

export function setupTaskActions() {
  const board = document.getElementById("board");

  board.addEventListener("click", (event) => {
    const statusButton = event.target.closest('[data-action="advance-status"]');
    if (statusButton) {
      const card = statusButton.closest(".task-card");
      const task = getTaskById(card?.dataset.taskId);
      if (!task) return;

      const action = STATUS_ACTIONS[task.status];
      if (!action) return;

      updateTaskStatus(task.id, action.target);
      renderBoard();
      notify("success", action.message);
      return;
    }

    const editButton = event.target.closest('[data-action="edit-task"]');
    if (editButton) {
      const card = editButton.closest(".task-card");
      const task = getTaskById(card?.dataset.taskId);
      if (!task) return;

      openEditModal({
        task,
        triggerElement: editButton,
        onSave: (payload) => {
          updateTask(task.id, payload);
          renderBoard();
          notify("success", "Task updated successfully.");
        },
      });
      return;
    }

    const deleteButton = event.target.closest('[data-action="delete-task"]');
    if (deleteButton) {
      const card = deleteButton.closest(".task-card");
      const taskId = card?.dataset.taskId;
      if (!taskId) return;

      const task = getTaskById(taskId);
      if (!task) return;

      openDeleteConfirmModal({
        task,
        triggerElement: deleteButton,
        onConfirm: () => {
          deleteTask(taskId);
          renderBoard();
          notify("success", "Task deleted successfully.");
        },
      });
    }
  });
}