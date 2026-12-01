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

  it("distinguishes timeout and network failures", () => {
    expect(normalizeApiError({ code: "ECONNABORTED" }).category).toBe("timeout");
    expect(normalizeApiError({}).category).toBe("network");
  });
});
