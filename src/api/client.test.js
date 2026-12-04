import { describe, expect, it } from "vitest";
import { normalizeApiError } from "./client";

describe("ERPNext API error normalization", () => {
  it("classifies permission errors", () => {
    const error = normalizeApiError({ response: { status: 403, data: {} } });
    expect(error.category).toBe("permission");
    expect(error.message).toContain("permission");
  });

  it("preserves ERPNext validation messages", () => {
    const error = normalizeApiError({ response: { status: 417, data: { message: "Expected end date is required" } } });
    expect(error.category).toBe("validation");
    expect(error.message).toBe("Expected end date is required");
  });

  it("removes Frappe exception class names from user-facing messages", () => {
    const error = normalizeApiError({ response: { status: 417, data: {
      exception: 'frappe.exceptions.ValidationError: Project must have exactly one User whose User Type is marked "Is Owner Type".',
      exc_type: "ValidationError",
    } } });
    expect(error.category).toBe("validation");
    expect(error.message).toBe('Project must have exactly one User whose User Type is marked "Is Owner Type".');
  });

  it("extracts readable messages from Frappe server message payloads", () => {
    const serverMessages = JSON.stringify([JSON.stringify({ message: "<strong>Project owner</strong> is required &amp; must be active." })]);
    const error = normalizeApiError({ response: { status: 417, data: { _server_messages: serverMessages, exc_type: "ValidationError" } } });
    expect(error.message).toBe("Project owner is required & must be active.");
  });

  it("classifies rate limits and hides empty gateway responses", () => {
    expect(normalizeApiError({ response: { status: 429, data: {} } }).category).toBe("rate_limit");
    expect(normalizeApiError({ response: { status: 502, data: {} } }).message).toBe("ERPNext is temporarily unavailable. Please try again.");
  });

  it("cleans plain-text proxy responses", () => {
    const error = normalizeApiError({ response: { status: 500, data: "<h1>Upstream service failed</h1>" } });
    expect(error.message).toBe("Upstream service failed");
  });

  it("distinguishes timeout and network failures", () => {
    expect(normalizeApiError({ code: "ECONNABORTED" }).category).toBe("timeout");
    expect(normalizeApiError({}).category).toBe("network");
  });
});
