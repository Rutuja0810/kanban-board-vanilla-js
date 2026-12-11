import { setupDragAndDrop } from "./modules/drag.js";
import { setupTaskModal } from "./modules/modal.js";
import {
  setupAddTaskButtons,
  setupTaskActions,
  renderBoard,
} from "./modules/task.js";
import { initState } from "./modules/state.js";
import { setupToolbar } from "./modules/toolbar.js";
import { setupNotifications } from "./modules/notifications.js";

window.addEventListener("DOMContentLoaded", () => {
  setupNotifications();
  initState();
  setupTaskModal();
  setupToolbar();
  setupAddTaskButtons();
  setupTaskActions();
  renderBoard();
  setupDragAndDrop();
});