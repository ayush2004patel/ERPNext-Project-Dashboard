import { beforeEach, describe, expect, it } from "vitest";
import { deleteFilterView, loadSavedFilters, saveFilterView } from "./savedFilters";

beforeEach(() => {
  const values = new Map();
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), clear: () => values.clear() };
});

describe("saved filter views", () => {
  it("saves and restores scoped filters", () => {
    saveFilterView("my-tasks", "Urgent", { status: "Working" });
    expect(loadSavedFilters("my-tasks")[0]).toMatchObject({ name: "Urgent", filters: { status: "Working" } });
  });

  it("replaces names case-insensitively and deletes by id", () => {
    saveFilterView("tasks", "Review", { status: "Open" });
    const replaced = saveFilterView("tasks", "review", { status: "Pending Review" });
    expect(replaced).toHaveLength(1);
    expect(replaced[0].filters.status).toBe("Pending Review");
    expect(deleteFilterView("tasks", replaced[0].id)).toEqual([]);
  });

  it("recovers from invalid storage", () => {
    localStorage.setItem("erp-smart-pm.saved-filters.bad", "invalid");
    expect(loadSavedFilters("bad")).toEqual([]);
  });
});
