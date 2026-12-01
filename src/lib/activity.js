import { format, isValid, parseISO } from "date-fns";

export function activityPlainText(value) {
  return value?.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim() || "Activity updated";
}

export function activityDisplayTime(value) {
  if (!value) return "";
  const date = parseISO(value.replace(" ", "T"));
  return isValid(date) ? format(date, "MMM d, yyyy · h:mm a") : value;
}

export function activityVersionSummary(version, entity = "Record") {
  try {
    const data = typeof version.data === "string" ? JSON.parse(version.data) : version.data;
    const fields = (data?.changed ?? []).map((change) => change[0]).filter(Boolean);
    return fields.length ? `Updated ${fields.slice(0, 4).join(", ")}${fields.length > 4 ? " and more" : ""}` : `${entity} details updated`;
  } catch {
    return `${entity} details updated`;
  }
}
