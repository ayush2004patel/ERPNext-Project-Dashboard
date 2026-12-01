export const DEFAULT_TASK_STATUSES = ["Open", "Working", "Pending Review", "Completed", "Cancelled"];
export const DEFAULT_TASK_PRIORITIES = ["Low", "Medium", "High", "Urgent"];

export function parseSelectOptions(meta, fieldname, fallback) {
  const field = meta?.fields?.find((entry) => entry.fieldname === fieldname);
  const options = String(field?.options || "").split("\n").map((value) => value.trim()).filter(Boolean);
  return options.length ? [...new Set(options)] : fallback;
}

export function normalizeTaskMetadata(meta) {
  return { statuses: parseSelectOptions(meta, "status", DEFAULT_TASK_STATUSES), priorities: parseSelectOptions(meta, "priority", DEFAULT_TASK_PRIORITIES) };
}
