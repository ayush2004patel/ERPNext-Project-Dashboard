import process from "node:process";

const baseUrl = process.env.ERPNEXT_STAGING_URL?.replace(/\/$/, "");
const cookie = process.env.ERPNEXT_STAGING_COOKIE;
const token = process.env.ERPNEXT_STAGING_TOKEN;

if (!baseUrl) {
  console.error("Staging verification skipped: set ERPNEXT_STAGING_URL to the ERPNext staging origin.");
  process.exit(2);
}

if (!baseUrl.startsWith("https://") && !baseUrl.startsWith("http://localhost")) {
  console.error("Refusing to verify a non-HTTPS remote target.");
  process.exit(2);
}

const headers = { Accept: "application/json" };
if (cookie) headers.Cookie = cookie;
if (token) headers.Authorization = `token ${token}`;

const checks = [
  ["Authentication", "/api/method/frappe.auth.get_logged_user", (body) => body.message && body.message !== "Guest"],
  ["Project read access", "/api/resource/Project?fields=%5B%22name%22%5D&limit_page_length=1", (body) => Array.isArray(body.data)],
  ["Task read access", "/api/resource/Task?fields=%5B%22name%22%5D&limit_page_length=1", (body) => Array.isArray(body.data)],
  ["Task metadata", "/api/method/frappe.desk.form.load.getdoctype?doctype=Task", (body) => Boolean(body.docs?.[0]?.fields)],
];

let failed = false;
for (const [label, path, validate] of checks) {
  const started = performance.now();
  try {
    const response = await fetch(`${baseUrl}${path}`, { headers, redirect: "manual", signal: AbortSignal.timeout(15_000) });
    const elapsed = Math.round(performance.now() - started);
    const contentType = response.headers.get("content-type") || "";
    const body = contentType.includes("json") ? await response.json() : null;
    const valid = response.ok && body && validate(body);
    console.log(`${valid ? "PASS" : "FAIL"}  ${label} (${response.status}, ${elapsed} ms)`);
    if (!valid) failed = true;
  } catch (error) {
    failed = true;
    console.log(`FAIL  ${label} (${error.name}: ${error.message})`);
  }
}

if (failed) {
  console.error("Staging verification failed. No records were changed; all checks were read-only.");
  process.exit(1);
}

console.log("ERPNext staging verification passed. All checks were read-only.");
