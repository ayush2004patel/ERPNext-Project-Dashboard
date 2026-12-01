import client from "../client";
import { normalizeProjectMemberMetadata } from "@/lib/projectMemberMetadata";

// ─── ERPNext field list for Project ──────────────────────────────────────────
const PROJECT_FIELDS = [
  "name",
  "project_name",
  "status",
  "percent_complete",
  "expected_start_date",
  "expected_end_date",
  "actual_start_date",
  "actual_end_date",
  "project_type",
  "priority",
  "department",
  "notes",
  "is_active",
  "company",
  "customer",
  "estimated_costing",
  "total_costing_amount",
  "creation",
  "modified",
  "owner",
].join(",");

// ─── getProjects ──────────────────────────────────────────────────────────────
/**
 * Fetch a paginated, optionally filtered list of projects.
 *
 * @param {Object} params
 * @param {number}  [params.limit=20]
 * @param {number}  [params.offset=0]
 * @param {string}  [params.status]        - "Open" | "Completed" | "Cancelled"
 * @param {string}  [params.search]        - Searches project_name
 * @param {string}  [params.orderBy]       - Field to order by, e.g. "modified desc"
 * @returns {Promise<{ data: Project[], total_count: number }>}
 */
export async function getProjects({
  limit = 20,
  offset = 0,
  status,
  search,
  orderBy = "modified desc",
} = {}) {
  const filters = [];

  if (status) filters.push(["status", "=", status]);
  if (search) filters.push(["project_name", "like", `%${search}%`]);

  const requestParams = {
      fields: `["${PROJECT_FIELDS.split(",").join('","')}"]`,
      filters: filters.length ? JSON.stringify(filters) : undefined,
      limit_page_length: limit,
      limit_start: offset,
      order_by: orderBy,
  };
  const [{ data }, countResponse] = await Promise.all([
    client.get("/api/resource/Project", { params: requestParams }),
    client.get("/api/method/frappe.client.get_count", { params: { doctype: "Project", filters: requestParams.filters } }),
  ]);

  return {
    data: data.data ?? [],
    total_count: Number(countResponse.data?.message ?? data.data?.length ?? 0),
  };
}

// ─── getProject ───────────────────────────────────────────────────────────────
/**
 * Fetch a single project by its `name` (ERPNext document ID).
 *
 * @param {string} projectId
 * @returns {Promise<Project>}
 */
export async function getProject(projectId) {
  const { data } = await client.get(
    `/api/resource/Project/${encodeURIComponent(projectId)}`
  );
  return data.data;
}

export async function getProjectPermissions(projectId) {
  const { data } = await client.get("/api/method/frappe.desk.form.load.get_docinfo", { params: { doctype: "Project", name: projectId } });
  return (data.message ?? data).permissions ?? null;
}

export async function getProjectMemberMetadata() {
  try {
    const { data } = await client.get("/api/method/frappe.client.get_meta", { params: { doctype: "Project User" } });
    return normalizeProjectMemberMetadata(data.message ?? data);
  } catch (error) {
    if (error?.response?.status !== 417) throw error;
    const { data } = await client.get("/api/method/frappe.desk.form.load.getdoctype", { params: { doctype: "Project User" } });
    return normalizeProjectMemberMetadata(data.docs?.[0] ?? data.message ?? data);
  }
}

export async function getProjectActivity(projectId) {
  const { data } = await client.get("/api/method/frappe.desk.form.load.get_docinfo", { params: { doctype: "Project", name: projectId } });
  const info = data.message ?? data;
  return { comments: info.comments ?? [], communications: info.communications ?? [], versions: info.versions ?? [], attachments: info.attachments ?? [], permissions: info.permissions ?? null };
}

export async function addProjectComment(projectId, content) {
  const { data } = await client.post("/api/method/frappe.desk.form.utils.add_comment", { reference_doctype: "Project", reference_name: projectId, content });
  return data.message ?? data;
}

export async function uploadProjectFile(projectId, file) {
  const form = new FormData();
  form.append("file", file); form.append("doctype", "Project"); form.append("docname", projectId); form.append("is_private", "1");
  const { data } = await client.post("/api/method/upload_file", form);
  return data.message ?? data;
}

// ─── createProject ────────────────────────────────────────────────────────────
/**
 * Create a new project.
 *
 * @param {Partial<Project>} payload
 * @returns {Promise<Project>}
 */
export async function createProject(payload) {
  const { data } = await client.post("/api/resource/Project", payload);
  return data.data;
}

// ─── updateProject ────────────────────────────────────────────────────────────
/**
 * Update an existing project.
 *
 * @param {string} projectId
 * @param {Partial<Project>} payload
 * @returns {Promise<Project>}
 */
export async function updateProject(projectId, payload) {
  const { data } = await client.put(
    `/api/resource/Project/${encodeURIComponent(projectId)}`,
    payload
  );
  return data.data;
}

// ─── deleteProject ────────────────────────────────────────────────────────────
/**
 * Delete a project by its `name`.
 *
 * @param {string} projectId
 * @returns {Promise<{ message: string }>}
 */
export async function deleteProject(projectId) {
  const { data } = await client.delete(
    `/api/resource/Project/${encodeURIComponent(projectId)}`
  );
  return data;
}
