import type { Point, Span, Suggestion } from "../types";
import { questionKey } from "../rules/questions";
import { TENTATIVE } from "../rules/vague";

const plain = (c: string) => (/[“”„«»]/.test(c) ? '"' : /[‘’‚`]/.test(c) ? "'" : c);

/** Collapses spacing and quote-mark style, and remembers where every character came from. */
function normalise(text: string) {
  let out = "";
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if (/\s/.test(text[i])) { if (out && !out.endsWith(" ")) { out += " "; at.push(i); } }
    else { out += plain(text[i]); at.push(i); }
  }
  return { out, at };
}

/** Finds a quote in the original, word for word. Returns null if the client never wrote it. */
export function locate(text: string, quote: string, near?: number): { start: number; end: number } | null {
  if (near !== undefined && text.startsWith(quote, near)) return { start: near, end: near + quote.length };
  const hay = normalise(text);
  const needle = normalise(quote).out.trim();
  if (needle.length < 2) return null;
  for (let i = hay.out.indexOf(needle); i >= 0; i = hay.out.indexOf(needle, i + 1)) {
    const cut = (a?: string, b?: string) => !!a && !!b && /[\p{L}\p{N}]/u.test(a) && /[\p{L}\p{N}]/u.test(b);
    if (cut(hay.out[i - 1], needle[0]) || cut(needle.at(-1), hay.out[i + needle.length])) continue; // "app" is not a quote from "happy"
    return { start: hay.at[i], end: hay.at[i + needle.length - 1] + 1 };
  }
  return null;
}

const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const facts = (s: string) => {
  const t = s.toLowerCase().replace(/(\d),(?=\d)/g, "$1");
  const months = t.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/g)?.filter((m) => !["mark", "marketing", "maybe", "market", "decide", "decision"].includes(m)).map((m) => m.slice(0, 3)) ?? [];
  return [...(t.match(/\d+/g) ?? []), ...NUMBERS.flatMap((w, i) => (new RegExp(`\\b${w}\\b`).test(t) ? [String(i)] : [])), ...months];
};
const STOP = new Set("the a an for of and to in on with is be will page pages website site app section feature user users online included not budget ready by".split(" "));
const stems = (s: string) => (s.toLowerCase().match(/[\p{L}]{3,}/gu) ?? []).filter((w) => !STOP.has(w)).map((w) => w.slice(0, 5));

/** The words around a quote. Stops anyone trimming "maybe" or "no" off the front of it. */
function around(text: string, start: number, end: number) {
  const left = text.slice(0, start);
  const sentence = left.slice(Math.max(...[...left.matchAll(/[.!?;\n]|\bbut\b|\b(?:we|i) (?:also )?(?:need|want|would like)\b|\bplease\b/gi)].map((m) => m.index + m[0].length), 0));
  const right = text.slice(end).split(/[.!?;,\n]|\band\b|\bbut\b|\bplus\b/i)[0];
  const clause = sentence.split(/,|\band\b|\bjust\b|\bonly\b/i).at(-1) ?? "";
  return { sentence, right, clause };
}
const NEGATIVE = /\b(?:no|not|without|don['’]?t|do not|never|skip|exclude|avoid)\b(?!.*\bhave\b)/i;

export interface LockResult { points: Point[]; blocked: number }

/**
 * The Quote Lock. A suggestion becomes a point only if:
 *  1. its quote is in the client's message, word for word;
 *  2. every number and month in its title is also in the quote.
 * It is Confirmed only if the client's wording is firm. Tentative wording makes it Unclear,
 * and "no login" becomes something left out, never something to build.
 */
export function quoteLock(text: string, suggestions: Suggestion[]): LockResult {
  const points: Point[] = [];
  let blocked = 0;
  for (const s of suggestions) {
    const hit = locate(text, s.quote, s.start);
    if (!hit) { blocked++; continue; }
    let { start, end } = hit;
    let quote = text.slice(start, end);
    const allowed = new Set(facts(quote));
    if (facts(s.title).some((f) => !allowed.has(f))) { blocked++; continue; }

    let title = s.title.trim();
    if (s.from === "ai") {
      const words = stems(title), known = new Set(stems(quote));
      if (words.length && words.filter((w) => known.has(w)).length / words.length < 0.5) title = quote; // the title drifted, so use the client's words
    }
    title = title.charAt(0).toUpperCase() + title.slice(1);
    let { category } = s;
    const near = around(text, start, end);
    if ((category === "feature" || category === "page") && NEGATIVE.test(`${near.clause}${quote}`)) {
      const no = near.clause.search(NEGATIVE);
      if (no >= 0) { start -= near.clause.length - no; quote = text.slice(start, end); }
      category = "constraint";
      title = `Not included: ${title}`;
    }
    const hedge = TENTATIVE.exec(quote)?.[0] ?? (category !== "style" ? TENTATIVE.exec(near.sentence)?.[0] ?? TENTATIVE.exec(near.right)?.[0] : undefined);
    const unclear = !!s.unclear || !!hedge;
    const span: Span = { source: "request", text: quote, start, end };
    const base = { category, title };
    const why = s.from === "ai" && hedge ? `“${hedge}” means this is not decided yet.` : s.unclear ? s.reason ?? "The wording could mean more than one thing." : `“${hedge}” means this is not decided yet.`;
    points.push({
      id: "", ...base, from: s.from, label: unclear ? "unclear" : "confirmed", spans: [span], key: unclear ? questionKey(base) : undefined,
      reason: unclear ? why : "Stated in the client’s message.",
      question: unclear ? s.question || ask(base) : undefined,
    });
  }
  return { points: tidy(points), blocked };
}

function ask({ category, title }: Pick<Point, "category" | "title">): string {
  const t = title.replace(/^(Budget|Timing|Date mentioned): /, "");
  const low = /^(FAQ|WhatsApp)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
  if (category === "feature" || category === "page") return `Do you want ${low} in the first version, or can it come later?`;
  if (category === "budget") return `You mentioned ${t}. What is the most you want to spend?`;
  if (category === "deadline") return "What exact date do you need this finished by?";
  return `Could you tell us more about this: “${t}”?`;
}

const overlap = (a: Span, b: Span) => Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start)) / Math.min(a.end - a.start, b.end - b.start);

/** Removes repeats. When the rules and the AI disagree, the more careful label wins. */
function tidy(points: Point[]): Point[] {
  const kept: Point[] = [];
  for (const p of points) {
    const twin = kept.find((k) => {
      if (k.category === p.category && k.title.toLowerCase() === p.title.toLowerCase()) return true;
      if (overlap(k.spans[0], p.spans[0]) < 0.6) return false;
      if (p.from !== "ai") return k.category === "page" && p.category === "project" && k.title === p.title;
      if (k.category === p.category && ["deadline", "budget", "style", "project", "content"].includes(k.category)) return true;
      const t = new Set(stems(k.title));
      return stems(p.title).some((w) => t.has(w)) || k.title.toLowerCase() === p.title.toLowerCase();
    });
    if (!twin) { kept.push(p); continue; }
    if (p.label === "unclear" && twin.label === "confirmed") Object.assign(twin, { label: "unclear", reason: p.reason, question: p.question ?? ask(twin), key: questionKey(twin) });
  }
  return kept.sort((a, b) => a.spans[0].start - b.spans[0].start).map((p, i) => ({ ...p, id: `p${i + 1}` }));
}
