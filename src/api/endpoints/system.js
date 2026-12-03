import client, { disableDevelopmentToken, enableDevelopmentToken, hasDevelopmentToken, isDevelopmentTokenEnabled } from "../client";

export async function getConnectionStatus() {
  const startedAt = performance.now();
  const { data } = await client.get("/api/method/frappe.auth.get_logged_user");
  const user = data?.message ?? "Guest";

  return {
    connected: true,
    authenticated: user !== "Guest",
    user,
    latencyMs: Math.round(performance.now() - startedAt),
    apiBaseUrl: client.defaults.baseURL || window.location.origin,
    authMode:
      hasDevelopmentToken() && isDevelopmentTokenEnabled()
        ? "Development API token"
        : "ERPNext session",
  };
}

export async function getAssignableUsers() {
  const { data } = await client.get("/api/resource/User", {
    params: {
      fields: JSON.stringify(["name", "full_name", "user_image"]),
      filters: JSON.stringify([["enabled", "=", 1], ["user_type", "=", "System User"]]),
      limit_page_length: 500,
      order_by: "full_name asc",
    },
  });
  return data.data ?? [];
}

export async function logout() {
  if (hasDevelopmentToken() && isDevelopmentTokenEnabled()) {
    disableDevelopmentToken();
    return { mode: "development-token", message: "Development token disabled for this tab" };
  }
  const { data } = await client.post("/api/method/logout");
  return { mode: "session", message: data.message ?? data };
}

export async function reconnectDevelopmentToken() {
  if (!hasDevelopmentToken()) throw new Error("No development API token is configured.");
  enableDevelopmentToken();
  try {
    return await getConnectionStatus();
  } catch (error) {
    disableDevelopmentToken();
    throw error;
  }
}

export async function getTimeLogSetup(user) {
  const [employeeResponse, activityResponse] = await Promise.all([
    client.get("/api/method/frappe.client.get_value", { params: { doctype: "Employee", filters: JSON.stringify({ user_id: user, status: "Active" }), fieldname: JSON.stringify(["name", "employee_name", "company"]) } }),
    client.get("/api/resource/Activity Type", { params: { fields: JSON.stringify(["name"]), limit_page_length: 200, order_by: "name asc" } }),
  ]);
  return { employee: employeeResponse.data?.message ?? null, activityTypes: activityResponse.data?.data ?? [] };
}

export async function getNotifications(user) {
  const { data } = await client.get("/api/resource/Notification Log", { params: {
    fields: JSON.stringify(["name", "subject", "email_content", "document_type", "document_name", "from_user", "read", "creation", "type"]),
    filters: JSON.stringify([["for_user", "=", user]]),
    limit_page_length: 50,
    order_by: "creation desc",
  } });
  return data.data ?? [];
}

export async function markNotificationsRead(names) {
  await Promise.all(names.map((name) => client.put(`/api/resource/Notification Log/${encodeURIComponent(name)}`, { read: 1 })));
  return names;
}
