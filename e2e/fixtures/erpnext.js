const projects = [
  {
    name: "PROJ-ALPHA",
    project_name: "Alpha Launch",
    status: "Open",
    percent_complete: 45,
    expected_start_date: "2026-11-01",
    expected_end_date: "2026-12-20",
    company: "Acme Ltd",
    modified: "2026-12-01 09:00:00",
  },
  {
    name: "PROJ-BETA",
    project_name: "Beta Migration",
    status: "Completed",
    percent_complete: 100,
    expected_start_date: "2026-09-01",
    expected_end_date: "2026-11-15",
    company: "Acme Ltd",
    modified: "2026-11-29 13:00:00",
  },
];

const tasks = [
  {
    name: "TASK-0001",
    subject: "Prepare launch plan",
    project: "PROJ-ALPHA",
    status: "Working",
    priority: "High",
    progress: 50,
    exp_end_date: "2026-12-10",
    expected_time: 8,
    actual_time: 4,
    _assign: '["manager@example.com"]',
    modified: "2026-12-01 10:00:00",
  },
  {
    name: "TASK-0002",
    subject: "Validate migrated records",
    project: "PROJ-BETA",
    status: "Completed",
    priority: "Medium",
    progress: 100,
    exp_end_date: "2026-11-12",
    expected_time: 5,
    actual_time: 6,
    _assign: '["manager@example.com"]',
    modified: "2026-11-12 16:00:00",
  },
];

function json(route, body, status = 200) {
  return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}

export async function mockERPNext(page, options = {}) {
  const { expireSession = false } = options;

  await page.route(/\/api\/(?:method|resource)\//, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;

    if (expireSession && path.includes("frappe.auth.get_logged_user")) {
      return json(route, { exc_type: "AuthenticationError", message: "Login required" }, 401);
    }
    if (path.includes("frappe.auth.get_logged_user")) {
      return json(route, { message: "manager@example.com" });
    }
    if (path === "/api/resource/Project") {
      return json(route, { data: projects });
    }
    if (path.startsWith("/api/resource/Project/")) {
      return json(route, { data: projects.find((item) => path.endsWith(item.name)) || projects[0] });
    }
    if (path === "/api/resource/Task") {
      return json(route, { data: tasks, total_count: tasks.length });
    }
    if (path.startsWith("/api/resource/Task/")) {
      return json(route, { data: tasks.find((item) => path.endsWith(item.name)) || tasks[0] });
    }
    if (path.includes("frappe.client.get_count")) {
      return json(route, { message: projects.length });
    }
    if (path === "/api/resource/User") {
      return json(route, { data: [{ name: "manager@example.com", full_name: "Project Manager" }] });
    }
    if (path === "/api/resource/Notification%20Log" || path === "/api/resource/Notification Log") {
      return json(route, { data: [] });
    }
    if (path.includes("frappe.client.get_meta")) {
      return json(route, { message: { fields: [] } });
    }
    if (path.includes("get_docinfo")) {
      return json(route, { message: { permissions: { read: 1, write: 1, create: 1, delete: 1 }, comments: [], communications: [], versions: [], attachments: [] } });
    }
    return json(route, request.method() === "GET" ? { data: [], message: [] } : { message: "ok" });
  });
}
