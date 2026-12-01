import { describe, expect, it } from "vitest";
import { activityPlainText, activityVersionSummary } from "./activity";

describe("ERPNext activity formatting", () => {
  it("converts comment HTML into readable text", () => expect(activityPlainText("<p>Hello&nbsp;&amp; welcome</p>")).toBe("Hello & welcome"));
  it("summarizes changed fields", () => expect(activityVersionSummary({ data: JSON.stringify({ changed: [["status"], ["priority"]] }) }, "Project")).toBe("Updated status, priority"));
  it("handles malformed version data", () => expect(activityVersionSummary({ data: "bad" }, "Project")).toBe("Project details updated"));
});
