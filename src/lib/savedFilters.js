const PREFIX = "erp-smart-pm.saved-filters.";

export function loadSavedFilters(scope) {
  try { return JSON.parse(localStorage.getItem(`${PREFIX}${scope}`) || "[]"); }
  catch { return []; }
}

export function saveFilterView(scope, name, filters) {
  const current = loadSavedFilters(scope);
  const normalizedName = name.trim();
  const view = { id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`, name: normalizedName, filters };
  const next = [...current.filter((item) => item.name.toLowerCase() !== normalizedName.toLowerCase()), view];
  localStorage.setItem(`${PREFIX}${scope}`, JSON.stringify(next));
  return next;
}

export function deleteFilterView(scope, id) {
  const next = loadSavedFilters(scope).filter((view) => view.id !== id);
  localStorage.setItem(`${PREFIX}${scope}`, JSON.stringify(next));
  return next;
}
