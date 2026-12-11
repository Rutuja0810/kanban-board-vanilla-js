import {
  getViewState,
  setViewState,
  resetViewState,
  isViewFilterActive,
} from "./view.js";
import { renderBoard } from "./task.js";

const ACTIVE_SELECT_CLASS =
  "ring-2 ring-indigo-500 border-indigo-400 bg-indigo-50/40";
const INPUT_BASE =
  "border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";

function syncToolbarControls() {
  const state = getViewState();

  const searchInput = document.getElementById("taskSearch");
  const priorityFilter = document.getElementById("priorityFilter");
  const dueDateFilter = document.getElementById("dueDateFilter");
  const sortOption = document.getElementById("sortOption");

  searchInput.value = state.search;
  priorityFilter.value = state.priority;
  dueDateFilter.value = state.dueFilter;
  sortOption.value = state.sort;

  const resetBtn = document.getElementById("resetFiltersBtn");
  const searchClearBtn = document.getElementById("clearSearchBtn");
  const activeFilters = isViewFilterActive();
  const activeSort = state.sort !== "default";
  const active = activeFilters || activeSort;

  resetBtn.classList.toggle("ring-2", active);
  resetBtn.classList.toggle("ring-indigo-300", active);
  searchClearBtn.classList.toggle("hidden", !state.search.trim());

  priorityFilter.classList.toggle(ACTIVE_SELECT_CLASS, state.priority !== "all");
  dueDateFilter.classList.toggle(ACTIVE_SELECT_CLASS, state.dueFilter !== "all");
  sortOption.classList.toggle(ACTIVE_SELECT_CLASS, activeSort);
  searchInput.classList.toggle(ACTIVE_SELECT_CLASS, Boolean(state.search.trim()));
}

export function applyResetFilters() {
  resetViewState();
  syncToolbarControls();
  renderBoard();
}

export function setupToolbar() {
  const searchInput = document.getElementById("taskSearch");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const priorityFilter = document.getElementById("priorityFilter");
  const dueDateFilter = document.getElementById("dueDateFilter");
  const sortOption = document.getElementById("sortOption");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const globalResetBtn = document.getElementById("globalResetFiltersBtn");

  for (const select of [priorityFilter, dueDateFilter, sortOption]) {
    select.classList.add(INPUT_BASE);
  }
  searchInput.classList.add(INPUT_BASE);

  const rerender = () => {
    syncToolbarControls();
    renderBoard();
  };

  searchInput.addEventListener("input", () => {
    setViewState({ search: searchInput.value });
    rerender();
  });

  clearSearchBtn.addEventListener("click", () => {
    setViewState({ search: "" });
    rerender();
  });

  priorityFilter.addEventListener("change", () => {
    setViewState({ priority: priorityFilter.value });
    rerender();
  });

  dueDateFilter.addEventListener("change", () => {
    setViewState({ dueFilter: dueDateFilter.value });
    rerender();
  });

  sortOption.addEventListener("change", () => {
    setViewState({ sort: sortOption.value });
    rerender();
  });

  resetFiltersBtn.addEventListener("click", applyResetFilters);
  globalResetBtn?.addEventListener("click", applyResetFilters);

  syncToolbarControls();
}