import { describe, expect, it } from "vitest";
import { DEFAULT_TASK_PRIORITIES, DEFAULT_TASK_STATUSES, normalizeTaskMetadata } from "./taskMetadata";

describe("ERPNext Task metadata", () => {
  it("reads custom status and priority options", () => {
    const result = normalizeTaskMetadata({ fields: [{ fieldname: "status", options: "Open\nBlocked\nDone" }, { fieldname: "priority", options: "P1\nP2" }] });
    expect(result.statuses).toEqual(["Open", "Blocked", "Done"]);
    expect(result.priorities).toEqual(["P1", "P2"]);
  });
  it("uses safe defaults when metadata is unavailable", () => expect(normalizeTaskMetadata(null)).toEqual({ statuses: DEFAULT_TASK_STATUSES, priorities: DEFAULT_TASK_PRIORITIES }));
});
