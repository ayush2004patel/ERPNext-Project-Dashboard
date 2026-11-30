import { describe, expect, it } from "vitest";
import {
  getAssigneeDisplayName,
  getPrimaryAssignee,
  getTaskAssignees,
  parseAssignees,
} from "./assignments";

describe("assignment adapters", () => {
  it("parses ERPNext _assign JSON arrays", () => {
    expect(parseAssignees('["one@example.com","two@example.com"]')).toEqual([
      "one@example.com",
      "two@example.com",
    ]);
  });

  it("supports plain assignment identifiers and empty values", () => {
    expect(parseAssignees("user@example.com")).toEqual(["user@example.com"]);
    expect(parseAssignees("")).toEqual([]);
    expect(parseAssignees(null)).toEqual([]);
  });

  it("ignores invalid array entries", () => {
    expect(parseAssignees(["valid@example.com", null, 42, ""])).toEqual([
      "valid@example.com",
    ]);
  });

  it("reads task assignments and returns the primary assignee", () => {
    const task = { _assign: '["first@example.com","second@example.com"]' };
    expect(getTaskAssignees(task)).toHaveLength(2);
    expect(getPrimaryAssignee(task)).toBe("first@example.com");
  });

  it("creates a readable fallback label", () => {
    expect(getAssigneeDisplayName("person@example.com")).toBe("person");
    expect(getAssigneeDisplayName(null)).toBe("Unassigned");
  });
});
