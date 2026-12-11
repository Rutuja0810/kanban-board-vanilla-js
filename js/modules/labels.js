export const LABEL_COLORS = [
  "blue",
  "green",
  "red",
  "yellow",
  "purple",
  "pink",
  "teal",
  "gray",
];

export const LABEL_COLOR_CLASSES = {
  blue: "bg-blue-200 text-blue-900",
  green: "bg-green-200 text-green-900",
  red: "bg-red-200 text-red-900",
  yellow: "bg-yellow-200 text-yellow-900",
  purple: "bg-purple-200 text-purple-900",
  pink: "bg-pink-200 text-pink-900",
  teal: "bg-teal-200 text-teal-900",
  gray: "bg-gray-200 text-gray-800",
};

const MAX_LABEL_NAME_LENGTH = 30;

function generateLabelId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `label-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isValidLabelColor(color) {
  return LABEL_COLORS.includes(color);
}

export function normalizeLabel(raw) {
  if (!raw || typeof raw !== "object") return null;
  if (typeof raw.id !== "string" || !raw.id) return null;
  if (typeof raw.name !== "string") return null;

  const name = raw.name.trim();
  if (!name || name.length > MAX_LABEL_NAME_LENGTH) return null;

  const color = isValidLabelColor(raw.color) ? raw.color : "gray";
  return { id: raw.id, name, color };
}

export function normalizeLabels(rawLabels) {
  if (!Array.isArray(rawLabels)) return [];
  const result = [];
  const seen = new Set();

  for (const entry of rawLabels) {
    const label = normalizeLabel(entry);
    if (!label) continue;
    const key = label.name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(label);
  }

  return result;
}

export function createLabel(name, color) {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > MAX_LABEL_NAME_LENGTH) return null;
  if (!isValidLabelColor(color)) return null;
  return { id: generateLabelId(), name: trimmed, color };
}

export function sanitizeLabelsForSave(draftLabels) {
  const result = [];
  const seen = new Set();

  for (const entry of draftLabels) {
    const name = typeof entry.name === "string" ? entry.name.trim() : "";
    if (!name) continue;

    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const color = isValidLabelColor(entry.color) ? entry.color : "gray";
    const id =
      typeof entry.id === "string" && entry.id
        ? entry.id
        : generateLabelId();

    if (name.length > MAX_LABEL_NAME_LENGTH) continue;
    result.push({ id, name, color });
  }

  return result;
}

export function cloneLabelsForEdit(labels) {
  return normalizeLabels(labels).map((label) => ({ ...label }));
}

export function getLabelBadgeClass(color) {
  return LABEL_COLOR_CLASSES[color] ?? LABEL_COLOR_CLASSES.gray;
}