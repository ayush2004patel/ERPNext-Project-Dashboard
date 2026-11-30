export function parseAssignees(rawValue) {
  if (Array.isArray(rawValue)) {
    return rawValue.filter((value) => typeof value === "string" && value.trim());
  }

  if (typeof rawValue !== "string" || !rawValue.trim()) return [];

  try {
    const parsed = JSON.parse(rawValue);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (value) => typeof value === "string" && value.trim()
      );
    }
    return typeof parsed === "string" && parsed.trim() ? [parsed] : [];
  } catch {
    return [rawValue.trim()];
  }
}

export function getTaskAssignees(task) {
  return parseAssignees(task?._assign ?? task?.assigned_to ?? "");
}

export function getPrimaryAssignee(task) {
  return getTaskAssignees(task)[0] ?? null;
}

export function getAssigneeDisplayName(identifier) {
  if (!identifier) return "Unassigned";
  return identifier.includes("@") ? identifier.split("@")[0] : identifier;
}
