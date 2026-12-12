let activePanel = null;
let activeCloseHandler = null;
let previousFocus = null;
let keydownHandler = null;

function getFocusableElements(panel) {
  return Array.from(
    panel.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  );
}

function handleDialogKeydown(event) {
  if (!activePanel || !activeCloseHandler) return;

  if (event.key === "Escape") {
    event.preventDefault();
    activeCloseHandler();
    return;
  }

  if (event.key !== "Tab") return;

  const focusables = getFocusableElements(activePanel);
  if (focusables.length === 0) return;

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;

  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

export function openDialog({
  modalRoot,
  panel,
  triggerElement,
  initialFocus,
}) {
  previousFocus =
    triggerElement instanceof HTMLElement
      ? triggerElement
      : document.activeElement;

  activePanel = panel;
  modalRoot.classList.remove("hidden");
  modalRoot.style.display = "flex";
  document.body.classList.add("overflow-hidden");

  keydownHandler = handleDialogKeydown;
  document.addEventListener("keydown", keydownHandler);

  const focusTarget = initialFocus ?? getFocusableElements(panel)[0];
  requestAnimationFrame(() => focusTarget?.focus());
}

export function closeDialog(modalRoot) {
  modalRoot.classList.add("hidden");
  modalRoot.style.display = "";
  document.body.classList.remove("overflow-hidden");

  activePanel = null;
  activeCloseHandler = null;

  if (keydownHandler) {
    document.removeEventListener("keydown", keydownHandler);
    keydownHandler = null;
  }

  if (previousFocus instanceof HTMLElement) {
    previousFocus.focus();
  }
  previousFocus = null;
}

export function registerDialogClose(closeHandler) {
  activeCloseHandler = closeHandler;
}