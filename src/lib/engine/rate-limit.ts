const WINDOW = 60_000;
const LIMIT = 12;
const hits = new Map<string, number[]>();

/** A light limit per visitor. It lives in memory, so each server copy counts separately. */
export function allow(who: string, now = Date.now()): boolean {
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW) hits.delete(k);
  const recent = (hits.get(who) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return false;
  hits.set(who, [...recent, now]);
  return true;
}
