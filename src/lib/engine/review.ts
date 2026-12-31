import type { Notice, Review, Suggestion } from "../types";
import { findConflicts } from "../rules/conflicts";
import { findMissing } from "../rules/decisions";
import { extractByRules } from "../rules/extract";
import { quoteLock } from "./quote-lock";

/** Builds the whole review. Safe to run in the browser: it holds no secrets and calls nothing. */
export function buildReview(text: string, ai: Suggestion[] | null, notice?: Notice): Review {
  const rules = quoteLock(text, extractByRules(text));
  const all = ai?.length ? quoteLock(text, [...extractByRules(text), ...ai]) : rules;
  const points = findConflicts(all.points);
  return { points: [...points, ...findMissing(points)], engine: ai ? "ai+rules" : "rules", blocked: Math.max(0, all.blocked - rules.blocked), notice };
}
