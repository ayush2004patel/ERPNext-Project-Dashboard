import client from "../client";
import { normalizeTaskMetadata } from "@/lib/taskMetadata";

// ─── ERPNext field list for Task ──────────────────────────────────────────────
const TASK_FIELDS = [
  "name",
  "subject",
  "project",
  "status",
  "priority",
  "exp_start_date",
  "exp_end_date",
  "progress",
  "expected_time",
  "actual_time",
  "description",
  "parent_task",
  "is_milestone",
  "creation",
  "modified",
  "owner",
  "_assign",
].join(",");

// ─── getTasks ─────────────────────────────────────────────────────────────────
/**
 * Fetch tasks, optionally filtered by project.
 *
 * @param {Object}  params
 * @param {string}  [params.projectId]
 * @param {string}  [params.status]      - "Open" | "Working" | "Pending Review" | "Completed" | "Cancelled"
 * @param {string}  [params.assignedTo]  - User email / ID
 * @param {string}  [params.priority]    - "Low" | "Medium" | "High" | "Urgent"
 * @param {string}  [params.search]      - Searches subject
 * @param {number}  [params.limit=100]
 * @param {number}  [params.offset=0]
 * @param {string}  [params.orderBy]
 * @returns {Promise<{ data: Task[], total_count: number }>}
 */
export async function getTasks({
  projectId,
  status,
  assignedTo,
  priority,
  search,
  limit = 100,
  offset = 0,
  orderBy = "modified desc",
} = {}) {
  const filters = [];

  if (projectId)  filters.push(["project",     "=",    projectId]);
  if (status)     filters.push(["status",      "=",    status]);
  if (assignedTo) filters.push(["_assign", "like", `%${assignedTo}%`]);
  if (priority)   filters.push(["priority",    "=",    priority]);
  if (search)     filters.push(["subject",     "like", `%${search}%`]);

  const { data } = await client.get("/api/resource/Task", {
    params: {
      fields: `["${TASK_FIELDS.split(",").join('","')}"]`,
      filters: filters.length ? JSON.stringify(filters) : undefined,
      limit_page_length: limit,
      limit_start: offset,
      order_by: orderBy,
    },
  });

  return {
    data: data.data ?? [],
    total_count: data.total_count ?? data.data?.length ?? 0,
  };
}

// ─── getTask ──────────────────────────────────────────────────────────────────
/**
 * Fetch a single task by its `name` (ERPNext document ID).
 *
 * @param {string} taskId
 * @returns {Promise<Task>}
 */
export async function getTask(taskId) {
  const { data } = await client.get(
    `/api/resource/Task/${encodeURIComponent(taskId)}`
  );
  return data.data;
}

export async function getTaskMetadata() {
  try {
    const { data } = await client.get("/api/method/frappe.client.get_meta", { params: { doctype: "Task" } });
    return normalizeTaskMetadata(data.message ?? data);
  } catch (error) {
    if (error?.response?.status !== 417) throw error;
    const { data } = await client.get("/api/method/frappe.desk.form.load.getdoctype", { params: { doctype: "Task" } });
    return normalizeTaskMetadata(data.docs?.[0] ?? data.message ?? data);
  }
}

export async function assignTask(taskId, user) {
  const { data } = await client.post("/api/method/frappe.desk.form.assign_to.add", {
    doctype: "Task",
    name: taskId,
    assign_to: JSON.stringify([user]),
  });
  return data.message;
}

export async function unassignTask(taskId, user) {
  const { data } = await client.post("/api/method/frappe.desk.form.assign_to.remove", {
    doctype: "Task",
    name: taskId,
    assign_to: user,
  });
  return data.message;
}

export async function updateTaskAssignees(taskId, currentAssignees, nextAssignees) {
  const current = new Set(currentAssignees);
  const next = new Set(nextAssignees);
  const additions = [...next].filter((user) => !current.has(user));
  const removals = [...current].filter((user) => !next.has(user));
  await Promise.all([
    ...additions.map((user) => assignTask(taskId, user)),
    ...removals.map((user) => unassignTask(taskId, user)),
  ]);
  return { taskId, assignees: nextAssignees };
}

export async function getTaskActivity(taskId) {
  const { data } = await client.get("/api/method/frappe.desk.form.load.get_docinfo", {
    params: { doctype: "Task", name: taskId },
  });
  const info = data.message ?? data;
  return { comments: info.comments ?? [], communications: info.communications ?? [], versions: info.versions ?? [], attachments: info.attachments ?? [], permissions: info.permissions ?? null };
}

export async function addTaskComment(taskId, content) {
  const { data } = await client.post("/api/method/frappe.desk.form.utils.add_comment", {
    reference_doctype: "Task",
    reference_name: taskId,
    content,
  });
  return data.message ?? data;
}

export async function uploadTaskFile(taskId, file) {
  const form = new FormData();
  form.append("file", file);
  form.append("doctype", "Task");
  form.append("docname", taskId);
  form.append("is_private", "1");
  const { data } = await client.post("/api/method/upload_file", form);
  return data.message ?? data;
}

export async function createTaskTimesheet({ employee, company, project, taskId, activityType, fromTime, hours, description }) {
  const { data } = await client.post("/api/resource/Timesheet", {
    employee,
    company,
    time_logs: [{ activity_type: activityType, from_time: fromTime, hours, project, task: taskId, description }],
  });
  return data.data;
}

// ─── createTask ───────────────────────────────────────────────────────────────
/**
 * Create a new task.
 *
 * @param {Partial<Task>} payload
 * @returns {Promise<Task>}
 */
export async function createTask(payload) {
  const { data } = await client.post("/api/resource/Task", payload);
  return data.data;
}

// ─── updateTask ───────────────────────────────────────────────────────────────
/**
 * Update an existing task (full or partial payload).
 *
 * @param {string} taskId
 * @param {Partial<Task>} payload
 * @returns {Promise<Task>}
 */
export async function updateTask(taskId, payload) {
  const { data } = await client.put(
    `/api/resource/Task/${encodeURIComponent(taskId)}`,
    payload
  );
  return data.data;
}

// ─── updateTaskStatus ─────────────────────────────────────────────────────────
/**
 * Convenience wrapper — update only the status of a task.
 * Useful for Kanban drag-and-drop.
 *
 * @param {string} taskId
 * @param {string} status  - "Open" | "Working" | "Pending Review" | "Completed" | "Cancelled"
 * @returns {Promise<Task>}
 */
export async function updateTaskStatus(taskId, status) {
  return updateTask(taskId, { status });
}

// ─── deleteTask ───────────────────────────────────────────────────────────────
/**
 * Delete a task by its `name`.
 *
 * @param {string} taskId
 * @returns {Promise<{ message: string }>}
 */
export async function deleteTask(taskId) {
  const { data } = await client.delete(
    `/api/resource/Task/${encodeURIComponent(taskId)}`
  );
  return data;
}
