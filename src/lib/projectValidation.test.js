import { describe, expect, it } from "vitest";
import { validateProject } from "./projectValidation";

describe("project validation", () => {
  it("requires a meaningful project name", () => {
    expect(validateProject({ project_name: "" }).project_name).toBeTruthy();
    expect(validateProject({ project_name: "AB" }).project_name).toBeTruthy();
  });

  it("rejects an end date before the start date", () => {
    const errors = validateProject({ project_name: "Migration", expected_start_date: "2026-12-10", expected_end_date: "2026-12-01" });
    expect(errors.expected_end_date).toContain("before");
  });

  it("accepts a valid project", () => {
    expect(validateProject({ project_name: "Migration", expected_start_date: "2026-12-01", expected_end_date: "2026-12-10", notes: "Ready" })).toEqual({});
  });
});
