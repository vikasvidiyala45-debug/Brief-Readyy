import type { Point } from "../types";
import { EXACT_DATE, MONEY } from "./extract";
import { NON_ANSWER } from "./vague";

export type Answers = Record<string, string>;

/** Says why a reply does not settle the question yet, or null when it does. */
export function whyNotSettled(category: Point["category"], reply: string): string | null {
  const vague = NON_ANSWER.exec(reply);
  if (vague) return `The client replied, but “${vague[0]}” still leaves this open.`;
  if (category === "deadline" && !new RegExp(EXACT_DATE, "i").test(reply)) return "The client replied, but there is still no exact date.";
  if (category === "budget" && !new RegExp(MONEY, "i").test(reply) && !/\d{3,}|\d ?k\b/i.test(reply)) return "The client replied, but there is still no amount.";
  return null;
}

/** Puts the client's replies into the review. A clear reply becomes the quote behind a Confirmed point. */
export function applyAnswers(points: Point[], answers: Answers): Point[] {
  let out = points;
  for (const [key, raw] of Object.entries(answers)) {
    const reply = raw.trim();
    const linked = out.filter((p) => p.key === key && p.label !== "confirmed");
    if (!reply || !linked.length) continue;
    const first = linked[0];
    const span = { source: "reply" as const, text: reply, start: 0, end: reply.length };
    const open = whyNotSettled(first.category, reply);
    const ids = new Set(linked.map((p) => p.id));
    if (open) {
      out = out.map((p) => (p.id === first.id ? { ...p, label: "unclear" as const, reason: open, spans: [...p.spans, span] } : p));
      continue;
    }
    let { category, title } = first;
    const short = reply.length > 140 ? `${reply.slice(0, 137)}…` : reply;
    if (category === "feature" && !first.id.startsWith("conflict-")) {
      if (/^(no|nope|not now|not needed|later|skip)\b/i.test(reply)) { category = "constraint"; title = `Not in the first version: ${first.title}`; }
      else if (!/^(yes|yeah|yep|sure|ok(?:ay)?|please do|definitely)\b[.!]?$/i.test(reply)) title = `${first.title}: ${short}`;
    } else title = `${first.title.replace(/:.*$| does not match$/, "")}: ${short}`;
    const settled: Point = { id: `reply-${key}`, key, label: "confirmed", category, title, reason: "Stated in the client’s reply.", spans: [span], question: first.question, from: "reply" };
    const at = out.findIndex((p) => p.id === first.id);
    out = out.filter((p) => !ids.has(p.id));
    out.splice(at, 0, settled);
  }
  return out;
}
