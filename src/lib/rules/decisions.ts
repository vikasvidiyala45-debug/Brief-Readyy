import type { Category, Point } from "../types";

interface Decision { key: string; category: Category; title: string; reason: string; question: string; settled: (p: Point[]) => boolean }

const has = (c: Category) => (ps: Point[]) => ps.some((p) => p.category === c);
const said = (re: RegExp) => (ps: Point[]) => ps.some((p) => p.spans.some((s) => re.test(s.text)));

/** Decisions a builder needs before starting. If the request never mentions one, it is Missing. */
export const DECISIONS: Decision[] = [
  { key: "project", category: "project", title: "What is being made", reason: "The request does not say what to make.", question: "What would you like us to make: a website, an app, or something else?", settled: has("project") },
  { key: "page", category: "page", title: "What must be included", reason: "We did not find any pages or features in the message.", question: "What pages or features must be in the first version?", settled: (p) => has("page")(p) || has("feature")(p) },
  { key: "deadline", category: "deadline", title: "Deadline", reason: "No date is mentioned.", question: "By what date must this be finished?", settled: has("deadline") },
  { key: "budget", category: "budget", title: "Budget", reason: "No amount is mentioned.", question: "What budget range should we plan for?", settled: has("budget") },
  { key: "approval", category: "approval", title: "Who approves it, and when it is finished", reason: "Nobody is named to approve the work, and there is no finish line.", question: "Who will approve the finished work, and what must work before you call it done?", settled: has("approval") },
];
const TEXT = /\b(text|content|copy|write|descriptions?|words|menu|prices?|information|details|syllabus)\b/i;
const WEB = /\b(web|site|website|store|shop|portal|landing|app|e-?commerce)/i;

export function findMissing(points: Point[]): Point[] {
  const miss = DECISIONS.filter((d) => !d.settled(points)).map(({ settled: _s, ...d }) => d);
  const content = points.filter((p) => p.category === "content");
  if (!content.some((p) => p.spans.some((s) => TEXT.test(s.text)))) {
    const menu = points.some((p) => p.title === "Menu page");
    miss.push({ key: "content", category: "content", title: menu ? "Menu items and prices" : content.length ? "Who provides the text" : "Who provides the content",
      reason: "Nobody is named to provide it.", question: menu ? "Who will send the menu items and prices, and by when?" : content.length ? "Who will write the text, and by when?" : "Who will provide the text, photos and logo, and by when?" });
  }
  const kind = points.find((p) => p.category === "project");
  if (kind && WEB.test(kind.title) && !said(/\b(domain|hosting|hosted)\b/i)(points))
    miss.push({ key: "hosting", category: "constraint", title: "Domain and hosting", reason: "The request does not say where it will live online.", question: "Do you already have a domain name and hosting, or should we arrange them?" });
  return miss.map((d) => ({ id: `missing-${d.key}`, label: "missing", category: d.category, title: d.title, reason: d.reason, question: d.question, key: d.key, spans: [], from: "rules" }));
}
