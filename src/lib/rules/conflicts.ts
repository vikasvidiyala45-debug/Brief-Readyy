import type { Point } from "../types";

const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const count = (t: string) => { const m = /^(\d+|[a-z]+)[- ](?:web ?)?([a-z]+?)s?$/i.exec(t); if (!m) return null; const n = WORDS[m[1].toLowerCase()] ?? Number(m[1]); return Number.isFinite(n) ? { n, noun: m[2].toLowerCase() } : null; };
const quoteList = (ps: Point[]) => ps.map((p) => `“${p.spans[0].text}”`).join(" and ");

/** When the request says two different things, show both and ask. Never pick one. */
export function findConflicts(points: Point[]): Point[] {
  let out = [...points];
  const merge = (group: Point[], title: string, category: Point["category"], question: string) => {
    if (group.length < 2) return;
    const ids = new Set(group.map((g) => g.id));
    const at = out.findIndex((p) => ids.has(p.id));
    out = out.filter((p) => !ids.has(p.id));
    out.splice(at, 0, { id: `conflict-${group[0].id}`, label: "unclear", category, title, from: "rules", key: `conflict-${group[0].id}`,
      reason: `The request says two different things: ${quoteList(group)}.`, spans: group.flatMap((g) => g.spans), question });
  };
  const distinct = (ps: Point[]) => ps.filter((p, i) => ps.findIndex((q) => q.spans[0].text.toLowerCase().replace(/^(by|before|on|until|till) /, "") === p.spans[0].text.toLowerCase().replace(/^(by|before|on|until|till) /, "")) === i);

  const counts = points.filter((p) => p.category === "page").map((p) => ({ p, c: count(p.spans[0]?.text ?? "") })).filter((x) => x.c);
  for (const noun of new Set(counts.map((x) => x.c!.noun))) {
    const same = counts.filter((x) => x.c!.noun === noun);
    if (new Set(same.map((x) => x.c!.n)).size > 1) merge(same.map((x) => x.p), `Number of ${noun}s does not match`, "page", `You mentioned both ${quoteList(same.map((x) => x.p))}. Which one is right?`);
  }
  const money = distinct(points.filter((p) => p.category === "budget" && /\d/.test(p.spans[0]?.text ?? "")));
  merge(money, "Budget does not match", "budget", `You mentioned both ${quoteList(money)}. Which amount is the budget for this project?`);
  const dates = distinct(points.filter((p) => p.category === "deadline" && p.label === "confirmed"));
  merge(dates, "Deadline does not match", "deadline", `You mentioned both ${quoteList(dates)}. Which date is the final deadline?`);
  for (const no of points.filter((p) => p.title.startsWith("Not included: "))) {
    const yes = points.find((p) => p.label === "confirmed" && p.title === no.title.slice(14));
    if (yes) merge([yes, no], `${yes.title}: wanted or not?`, yes.category, `You mentioned both ${quoteList([yes, no])}. Should we include ${yes.title.toLowerCase()}?`);
  }
  return out;
}
