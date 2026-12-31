import { MAX_QUESTIONS, type Category, type Point, type Question } from "../types";

/** Scope first, because it changes the price and the work. Style last. */
const ORDER: Category[] = ["project", "page", "feature", "deadline", "content", "budget", "approval", "constraint", "style"];

/** Points that one answer can settle share a key, so the client is asked only once. */
export function questionKey(p: Pick<Point, "category" | "title">): string {
  return p.category === "feature" || p.category === "content" || p.category === "constraint" ? `${p.category}:${p.title.toLowerCase()}` : p.category;
}

export function makeQuestions(points: Point[]): Question[] {
  const byKey = new Map<string, Question & { rank: number }>();
  for (const p of points) {
    if (p.label === "confirmed" || !p.question || !p.key) continue;
    const conflict = p.id.startsWith("conflict-");
    const q = byKey.get(p.key);
    if (q) { q.pointIds.push(p.id); continue; }
    byKey.set(p.key, { key: p.key, text: p.question, why: p.reason, pointIds: [p.id], rank: conflict ? -1 : ORDER.indexOf(p.category) + (p.key === "hosting" ? 0.5 : 0) });
  }
  return [...byKey.values()].sort((a, b) => a.rank - b.rank).slice(0, MAX_QUESTIONS).map(({ rank: _r, ...q }) => q);
}
