import {
  cloneLabelsForEdit,
  createLabel,
  sanitizeLabelsForSave,
  getLabelBadgeClass,
} from "./labels.js";
import { notify } from "./notifications.js";
import { openDialog, closeDialog, registerDialogClose } from "./dialog.js";

let modal;
let modalPanel;
let modalTitle;
let saveBtn;
let cancelBtn;
let closeBtn;
let titleInput;
let titleError;
let descInput;
let colorInput;
let priorityInput;
let dueDateInput;
let clearDueDateBtn;
let labelNameInput;
let labelColorInput;
let addLabelBtn;
let labelsDraftList;
let modalBackdrop;
let draftLabels = [];

let deleteModal;
let deletePanel;
let deleteBackdrop;
let deleteCloseBtn;
let deleteCancelBtn;
let deleteConfirmBtn;
let deleteTaskTitleEl;
let pendingDeleteCallback = null;

export function setupTaskModal() {
  modal = document.getElementById("taskModal");
  modalPanel = document.getElementById("modalPanel");
  modalTitle = document.getElementById("modalTitle");
  saveBtn = document.getElementById("saveTaskBtn");
  cancelBtn = document.getElementById("cancelTaskBtn");
  closeBtn = document.getElementById("closeModalBtn");
  titleInput = document.getElementById("taskTitle");
  titleError = document.getElementById("titleError");
  descInput = document.getElementById("taskDesc");
  colorInput = document.getElementById("taskColor");
  priorityInput = document.getElementById("taskPriority");
  dueDateInput = document.getElementById("taskDueDate");
  clearDueDateBtn = document.getElementById("clearDueDateBtn");
  labelNameInput = document.getElementById("labelNameInput");
  labelColorInput = document.getElementById("labelColorInput");
  addLabelBtn = document.getElementById("addLabelBtn");
  labelsDraftList = document.getElementById("labelsDraftList");
  modalBackdrop = document.getElementById("modalBackdrop");

  closeBtn.addEventListener("click", closeTaskModal);
  cancelBtn.addEventListener("click", closeTaskModal);
  modalBackdrop.addEventListener("click", closeTaskModal);

  clearDueDateBtn.addEventListener("click", () => {
    dueDateInput.value = "";
  });

  titleInput.addEventListener("input", () => {
    if (titleInput.value.trim()) clearTitleError();
  });

  addLabelBtn.addEventListener("click", () => {
    const label = createLabel(labelNameInput.value, labelColorInput.value);
    if (!label) {
      notify("warning", "Enter a valid label name before adding a label.");
      return;
    }

    const exists = draftLabels.some(
      (entry) => entry.name.toLowerCase() === label.name.toLowerCase()
    );
    if (exists) {
      notify("warning", "This label already exists on the task.");
      return;
    }

    draftLabels.push(label);
    labelNameInput.value = "";
    renderDraftLabels();
  });

  setupDeleteConfirmModal();
}

function setupDeleteConfirmModal() {
  deleteModal = document.getElementById("deleteConfirmModal");
  deletePanel = document.getElementById("deleteConfirmPanel");
  deleteBackdrop = document.getElementById("deleteConfirmBackdrop");
  deleteCloseBtn = document.getElementById("deleteConfirmCloseBtn");
  deleteCancelBtn = document.getElementById("deleteConfirmCancelBtn");
  deleteConfirmBtn = document.getElementById("deleteConfirmBtn");
  deleteTaskTitleEl = document.getElementById("deleteConfirmTaskTitle");

  deleteCloseBtn.addEventListener("click", closeDeleteConfirmModal);
  deleteCancelBtn.addEventListener("click", closeDeleteConfirmModal);
  deleteBackdrop.addEventListener("click", closeDeleteConfirmModal);

  deleteConfirmBtn.addEventListener("click", () => {
    if (!pendingDeleteCallback) return;
    const callback = pendingDeleteCallback;
    closeDeleteConfirmModal();
    callback();
  });
}

export function openAddModal({ onSave, triggerElement }) {
  openTaskModal({ mode: "add", onSave, triggerElement });
}

export function openEditModal({ task, onSave, triggerElement }) {
  openTaskModal({ mode: "edit", task, onSave, triggerElement });
}

export function openDeleteConfirmModal({ task, onConfirm, triggerElement }) {
  if (!task) return;

  deleteTaskTitleEl.textContent = task.title;
  pendingDeleteCallback = onConfirm;

  registerDialogClose(closeDeleteConfirmModal);
  openDialog({
    modalRoot: deleteModal,
    panel: deletePanel,
    triggerElement,
    initialFocus: deleteCancelBtn,
  });
}

function closeDeleteConfirmModal() {
  pendingDeleteCallback = null;
  closeDialog(deleteModal);
}

function showTitleError(message) {
  titleError.textContent = message;
  titleError.classList.remove("hidden");
  titleInput.classList.add("border-red-400", "focus:ring-red-400");
  titleInput.setAttribute("aria-invalid", "true");
}

function clearTitleError() {
  titleError.textContent = "";
  titleError.classList.add("hidden");
  titleInput.classList.remove("border-red-400", "focus:ring-red-400");
  titleInput.removeAttribute("aria-invalid");
}

function renderDraftLabels() {
  labelsDraftList.replaceChildren();

  if (draftLabels.length === 0) {
    const empty = document.createElement("p");
    empty.className = "text-xs text-slate-500";
    empty.textContent = "No labels added yet.";
    labelsDraftList.appendChild(empty);
    return;
  }

  for (const label of draftLabels) {
    const row = document.createElement("div");
    row.className = "flex items-center justify-between gap-2";

    const badge = document.createElement("span");
    badge.className = `text-xs px-2 py-0.5 rounded-full ${getLabelBadgeClass(label.color)}`;
    badge.textContent = label.name;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className =
      "text-xs text-red-600 hover:text-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded px-1";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      draftLabels = draftLabels.filter((entry) => entry.id !== label.id);
      renderDraftLabels();
    });

    row.append(badge, removeBtn);
    labelsDraftList.appendChild(row);
  }
}

function openTaskModal({ mode, task, onSave, triggerElement }) {
  modalTitle.textContent = mode === "edit" ? "Edit Task" : "Add New Task";
  saveBtn.textContent = mode === "edit" ? "Save Changes" : "Save Task";

  if (mode === "edit" && task) {
    titleInput.value = task.title;
    descInput.value = task.description;
    colorInput.value = task.color;
    priorityInput.value = task.priority ?? "medium";
    dueDateInput.value = task.dueDate ?? "";
    draftLabels = cloneLabelsForEdit(task.labels);
  } else {
    titleInput.value = "";
    descInput.value = "";
    colorInput.value = "bg-yellow-100";
    priorityInput.value = "medium";
    dueDateInput.value = "";
    draftLabels = [];
  }

  clearTitleError();
  renderDraftLabels();

  registerDialogClose(closeTaskModal);
  openDialog({
    modalRoot: modal,
    panel: modalPanel,
    triggerElement,
    initialFocus: titleInput,
  });

  saveBtn.onclick = () => {
    const title = titleInput.value.trim();
    const description = descInput.value.trim();
    const color = colorInput.value;
    const priority = priorityInput.value;
    const dueDate = dueDateInput.value.trim() || null;
    const labels = sanitizeLabelsForSave(draftLabels);

    if (!title) {
      showTitleError("Please enter a task title.");
      notify("warning", "Please enter a task title before saving.");
      titleInput.focus();
      return;
    }

    clearTitleError();
    closeTaskModal();
    onSave({ title, description, color, priority, dueDate, labels });
  };
}

function closeTaskModal() {
  closeDialog(modal);
  saveBtn.onclick = null;
  clearTitleError();
}