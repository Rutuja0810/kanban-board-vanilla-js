import { updateTaskStatus } from "./state.js";
import { renderBoard } from "./task.js";

const DROP_ZONE_ACTIVE_CLASSES = [
  "ring-2",
  "ring-indigo-400",
  "bg-indigo-50/80",
  "border-indigo-200",
];

function setDropZoneActive(zone, active) {
  for (const className of DROP_ZONE_ACTIVE_CLASSES) {
    zone.classList.toggle(className, active);
  }
}

export function setupDragAndDrop() {
  let draggedCard = null;

  document.addEventListener("dragstart", (event) => {
    if (event.target.closest("button")) return;

    const card = event.target.closest(".task-card");
    if (!card) return;

    draggedCard = card;
    card.classList.add("opacity-60", "scale-[0.98]", "shadow-lg");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", card.dataset.taskId ?? "");
  });

  document.addEventListener("dragend", (event) => {
    const card = event.target.closest(".task-card");
    if (!card) return;

    draggedCard = null;
    card.classList.remove("opacity-60", "scale-[0.98]", "shadow-lg");

    document.querySelectorAll("[data-drop-zone]").forEach((zone) => {
      setDropZoneActive(zone, false);
    });
  });

  const dropZones = document.querySelectorAll("[data-drop-zone]");

  dropZones.forEach((zone) => {
    zone.addEventListener("dragenter", (event) => {
      event.preventDefault();
      setDropZoneActive(zone, true);
    });

    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      setDropZoneActive(zone, true);
    });

    zone.addEventListener("dragleave", (event) => {
      if (event.relatedTarget && zone.contains(event.relatedTarget)) return;
      setDropZoneActive(zone, false);
    });

    zone.addEventListener("drop", (event) => {
      event.preventDefault();
      setDropZoneActive(zone, false);

      if (!draggedCard) return;

      const taskId = draggedCard.dataset.taskId;
      const column = zone.closest("[data-column]");
      const status = column?.dataset.column;

      if (taskId && status) {
        updateTaskStatus(taskId, status);
      }

      renderBoard();
    });
  });
}