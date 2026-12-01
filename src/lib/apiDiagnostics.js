const MAX_ENTRIES = 50;
let entries = [];
const listeners = new Set();

function emit() {
  listeners.forEach((listener) => listener());
}

export function recordApiRequest(entry) {
  entries = [{ timestamp: new Date().toISOString(), ...entry }, ...entries].slice(0, MAX_ENTRIES);
  emit();
}

export function getApiDiagnostics() {
  return entries;
}

export function subscribeApiDiagnostics(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function clearApiDiagnostics() {
  entries = [];
  emit();
}
