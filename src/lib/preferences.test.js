import { beforeEach, describe, expect, it } from "vitest";
import { applyPreferences, DEFAULT_PREFERENCES, getPreferences, savePreferences } from "./preferences";

beforeEach(() => {
  const values = new Map();
  globalThis.localStorage = {
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
  const classes = new Set();
  globalThis.document = { documentElement: { classList: { toggle: (name, enabled) => enabled ? classes.add(name) : classes.delete(name), contains: (name) => classes.has(name) } } };
  localStorage.clear();
});

describe("display preferences", () => {
  it("returns safe defaults when nothing is stored", () => {
    expect(getPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it("persists preferences and applies root classes", () => {
    const preferences = { compact: true, reduceMotion: true, highContrast: false };
    savePreferences(preferences);
    expect(getPreferences()).toEqual(preferences);
    expect(document.documentElement.classList.contains("compact-ui")).toBe(true);
    expect(document.documentElement.classList.contains("reduce-motion")).toBe(true);
  });

  it("recovers from invalid stored JSON", () => {
    localStorage.setItem("erp-smart-pm.preferences", "not-json");
    expect(getPreferences()).toEqual(DEFAULT_PREFERENCES);
    expect(() => applyPreferences(DEFAULT_PREFERENCES)).not.toThrow();
  });
});
