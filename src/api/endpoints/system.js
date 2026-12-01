import client from "../client";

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
      import.meta.env.DEV &&
      import.meta.env.VITE_API_KEY &&
      import.meta.env.VITE_API_SECRET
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
  const { data } = await client.post("/api/method/logout");
  return data.message ?? data;
}
