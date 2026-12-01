export const TASK_COLUMNS = [
  { id: "Open", title: "Open" },
  { id: "Working", title: "Working" },
  { id: "Pending Review", title: "Pending Review" },
  { id: "Completed", title: "Completed" },
  { id: "Cancelled", title: "Cancelled" },
];

export const TASK_COLUMN_IDS = TASK_COLUMNS.map((column) => column.id);

export function buildTaskColumns(statuses = [], tasks = []) {
  const values = [...statuses, ...tasks.map((task) => task.status)].filter(Boolean);
  const unique = values.length ? [...new Set(values)] : TASK_COLUMN_IDS;
  return unique.map((status) => ({ id: status, title: status }));
}
