const STORAGE_KEY = "erp-smart-pm.preferences";

export const DEFAULT_PREFERENCES = { compact: false, reduceMotion: false, highContrast: false };

export function getPreferences() {
  try {
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function applyPreferences(preferences) {
  const root = document.documentElement;
  root.classList.toggle("compact-ui", Boolean(preferences.compact));
  root.classList.toggle("reduce-motion", Boolean(preferences.reduceMotion));
  root.classList.toggle("high-contrast", Boolean(preferences.highContrast));
}

export function savePreferences(preferences) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  applyPreferences(preferences);
}
