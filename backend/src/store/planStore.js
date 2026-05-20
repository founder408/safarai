/** @type {Map<string, object>} */
const store = new Map();

export function savePlan(planId, data) {
  store.set(planId, data);
}

export function getPlan(planId) {
  return store.get(planId) ?? null;
}

export function hasPlan(planId) {
  return store.has(planId);
}

export function getPlanCount() {
  return store.size;
}
