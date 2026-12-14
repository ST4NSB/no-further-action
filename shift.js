// The shift is the sole source of review decisions and in-game time.
export const ASSIGNED_REFERENCES = Object.freeze(['0246', '0247', '0248']);
export const RETURN_REASONS = Object.freeze([
  'Documentation discrepancy', 'Missing or incomplete documentation',
  'Insufficient supporting evidence', 'Unresolved safeguarding concerns',
  'Further assessment required', 'Other',
]);
export const SHIFT_TIMES = Object.freeze([
  '2004-10-22T21:00', '2004-10-22T22:40',
  '2004-10-23T00:20', '2004-10-23T02:00',
]);
export function createShift() {
  const reviews = new Map(), listeners = new Set();
  const secrets = new Set();
  const inspected = new Set();
  return {
    inspect(reference) { if (ASSIGNED_REFERENCES.includes(reference)) inspected.add(reference); },
    isInspected(reference) { return inspected.has(reference); },
    hasSecret(id) { return secrets.has(id); },
    discover(id) {
      if ((id !== 'drawing' && id !== 'letter') || secrets.has(id)) return false;
      secrets.add(id);
      return true;
    },
    get secretCount() { return secrets.size; },
    submit(reference, decision, reason = '') {
      if (reference !== ASSIGNED_REFERENCES[reviews.size] || !inspected.has(reference)) return false;
      if (decision !== 'approve' && decision !== 'return') return false;
      if (decision === 'return' && !RETURN_REASONS.includes(reason)) return false;
      const review = Object.freeze({ decision, reason: decision === 'return' ? reason : '', timestamp: SHIFT_TIMES[reviews.size + 1] });
      reviews.set(reference, review);
      for (const listener of listeners) listener({ reference, ...review });
      return true;
    },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    getReview(reference) { return reviews.get(reference) ?? null; },
    isAvailable(reference) { return ASSIGNED_REFERENCES.indexOf(reference) <= reviews.size && ASSIGNED_REFERENCES.includes(reference); },
    get completed() { return reviews.size; },
    get canLeave() { return reviews.size === ASSIGNED_REFERENCES.length; },
    get time() { return SHIFT_TIMES[reviews.size]; },
  };
}
