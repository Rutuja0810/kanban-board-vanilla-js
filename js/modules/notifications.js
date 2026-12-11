let container = null;

const STYLES = {
  success: "border-green-200 bg-white text-slate-900",
  error: "border-red-200 bg-white text-slate-900",
  warning: "border-amber-200 bg-white text-slate-900",
  info: "border-indigo-200 bg-white text-slate-900",
};

const ICONS = {
  success: "text-green-600",
  error: "text-red-600",
  warning: "text-amber-600",
  info: "text-indigo-600",
};

const DEFAULT_TITLES = {
  success: "Success",
  error: "Error",
  warning: "Warning",
  info: "Information",
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function setupNotifications() {
  container = document.getElementById("toast-container");
}

export function notify(type, message, options = {}) {
  if (!container) return;

  const duration = options.duration ?? 4200;
  const title = options.title ?? DEFAULT_TITLES[type] ?? "Notice";

  const toast = document.createElement("div");
  toast.className = [
    "pointer-events-auto w-full rounded-lg border shadow-md px-4 py-3 flex gap-3 items-start",
    STYLES[type] ?? STYLES.info,
    prefersReducedMotion()
      ? ""
      : "transition-all duration-200 ease-out opacity-0 translate-y-2 motion-reduce:transition-none motion-reduce:transform-none",
  ]
    .filter(Boolean)
    .join(" ");
  toast.setAttribute("role", type === "error" ? "alert" : "status");

  const icon = document.createElement("span");
  icon.className = `mt-0.5 text-sm font-bold ${ICONS[type] ?? ICONS.info}`;
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = type === "success" ? "✓" : type === "error" ? "!" : "i";

  const body = document.createElement("div");
  body.className = "flex-1 min-w-0";

  const titleEl = document.createElement("p");
  titleEl.className = "text-sm font-semibold text-slate-900";
  titleEl.textContent = title;

  const messageEl = document.createElement("p");
  messageEl.className = "text-sm text-slate-600 mt-0.5";
  messageEl.textContent = message;

  body.append(titleEl, messageEl);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className =
    "shrink-0 text-slate-400 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded p-1";
  closeBtn.setAttribute("aria-label", "Dismiss notification");
  closeBtn.textContent = "×";

  toast.append(icon, body, closeBtn);
  container.appendChild(toast);

  if (!prefersReducedMotion()) {
    requestAnimationFrame(() => {
      toast.classList.remove("opacity-0", "translate-y-2");
    });
  }

  let removed = false;
  const remove = () => {
    if (removed) return;
    removed = true;
    if (prefersReducedMotion()) {
      toast.remove();
      return;
    }
    toast.classList.add("opacity-0", "translate-y-2");
    window.setTimeout(() => toast.remove(), 200);
  };

  const timer = window.setTimeout(remove, duration);
  closeBtn.addEventListener("click", () => {
    window.clearTimeout(timer);
    remove();
  });
}