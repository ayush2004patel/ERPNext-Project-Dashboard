import axios from "axios";
import { recordApiRequest } from "@/lib/apiDiagnostics";

const requestId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const DEV_TOKEN_DISABLED_KEY = "erp-smart-pm.dev-token-disabled";

export function hasDevelopmentToken() {
  return Boolean(import.meta.env.DEV && import.meta.env.VITE_API_KEY && import.meta.env.VITE_API_SECRET);
}

export function isDevelopmentTokenEnabled() {
  if (!hasDevelopmentToken()) return false;
  return typeof sessionStorage === "undefined" || sessionStorage.getItem(DEV_TOKEN_DISABLED_KEY) !== "true";
}

export function disableDevelopmentToken() {
  if (typeof sessionStorage !== "undefined") sessionStorage.setItem(DEV_TOKEN_DISABLED_KEY, "true");
}

export function enableDevelopmentToken() {
  if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(DEV_TOKEN_DISABLED_KEY);
}

export function normalizeApiError(error) {
  if (!error.response) return { message: error.code === "ECONNABORTED" ? "ERPNext request timed out — please try again." : "Network error — please check your connection.", status: null, category: error.code === "ECONNABORTED" ? "timeout" : "network", original: error };
  const { status, data } = error.response;
  const serverMessage = data?.message || data?.exception || data?.exc_type || "An unexpected error occurred.";
  const normalised = { message: serverMessage, status, category: "server", exc_type: data?.exc_type || null, original: error };
  if (status === 401) Object.assign(normalised, { message: "Your ERPNext session has expired or is not authenticated.", category: "authentication" });
  else if (status === 403) Object.assign(normalised, { message: "ERPNext denied permission for this action.", category: "permission" });
  else if (status === 404) Object.assign(normalised, { message: "The requested ERPNext resource was not found.", category: "not_found" });
  else if (status === 409) Object.assign(normalised, { message: serverMessage || "A conflicting ERPNext record already exists.", category: "conflict" });
  else if (status === 417 || status === 422) Object.assign(normalised, { message: serverMessage || "ERPNext rejected the submitted values.", category: "validation" });
  if (status === 401 && typeof window !== "undefined") window.dispatchEvent(new CustomEvent("erpnext:session-expired"));
  return normalised;
}

// ─── Axios Instance ────────────────────────────────────────────────────────────
const client = axios.create({
  // Keep development requests same-origin so Vite can proxy `/api` to ERPNext.
  // A production deployment may provide a same-origin gateway or an explicit URL.
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30_000,
  withCredentials: true,
});

// ─── Request Interceptor — Inject Auth Token ──────────────────────────────────
client.interceptors.request.use(
  (config) => {
    config.metadata = { requestId: requestId(), startedAt: performance.now() };
    const apiKey = import.meta.env.VITE_API_KEY;
    const apiSecret = import.meta.env.VITE_API_SECRET;

    // Browser-exposed API tokens are permitted only for local development.
    // Production should authenticate with a same-origin ERPNext session or gateway.
    if (import.meta.env.DEV && apiKey && apiSecret && isDevelopmentTokenEnabled()) {
      config.headers["Authorization"] = `token ${apiKey}:${apiSecret}`;
    }

    // For multipart uploads, let the browser set Content-Type automatically
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor — Normalise ERPNext Errors ─────────────────────────
client.interceptors.response.use(
  (response) => {
    const metadata = response.config.metadata ?? {};
    recordApiRequest({ id: metadata.requestId, method: response.config.method?.toUpperCase(), url: response.config.url, status: response.status, durationMs: Math.round(performance.now() - (metadata.startedAt ?? performance.now())), ok: true });
    return response;
  },
  (error) => {
    const normalised = normalizeApiError(error);
    const config = error.config ?? {};
    const metadata = config.metadata ?? {};
    normalised.requestId = metadata.requestId;
    normalised.method = config.method?.toUpperCase();
    normalised.url = config.url;
    recordApiRequest({ id: metadata.requestId, method: normalised.method, url: normalised.url, status: normalised.status, category: normalised.category, message: normalised.message, durationMs: Math.round(performance.now() - (metadata.startedAt ?? performance.now())), ok: false });
    return Promise.reject(normalised);
  }
);

export default client;
