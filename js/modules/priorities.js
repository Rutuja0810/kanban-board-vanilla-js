export const PRIORITIES = ["low", "medium", "high"];

export const PRIORITY_META = {
  low: {
    label: "Low",
    dotClass: "bg-green-600",
    textClass: "text-green-700",
    badgeClass: "bg-green-50 text-green-800 border border-green-200",
  },
  medium: {
    label: "Medium",
    dotClass: "bg-amber-500",
    textClass: "text-amber-700",
    badgeClass: "bg-amber-50 text-amber-800 border border-amber-200",
  },
  high: {
    label: "High",
    dotClass: "bg-red-600",
    textClass: "text-red-700",
    badgeClass: "bg-red-50 text-red-800 border border-red-200",
  },
};

export function normalizePriority(value) {
  return PRIORITIES.includes(value) ? value : "medium";
}

export function priorityRank(priority) {
  const order = { high: 3, medium: 2, low: 1 };
  return order[normalizePriority(priority)] ?? 2;
}