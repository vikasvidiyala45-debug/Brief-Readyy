import type { Category, Point, Question } from "./types";

/** Where a line in the brief came from. A builder's own note is never shown as the client's words. */
export type Origin = "client" | "reply" | "you" | "open";

export interface Row { id: string; section: Category; text: string; origin: Origin; quote?: string }
export interface AddedRow { id: string; section: Category; text: string }
export type Edits = Record<string, string>;

export const TBC = "To be confirmed";

export const SECTIONS: [Category, string][] = [
  ["project", "What we are making"], ["page", "Pages and parts"], ["feature", "Features"], ["content", "Content, and who provides it"],
  ["deadline", "Deadline"], ["budget", "Budget"], ["style", "Look and feel"], ["constraint", "Limits and things left out"], ["approval", "Approval and finish line"],
];

/** Builds the brief from Confirmed points only. A section with nothing confirmed says "To be confirmed". */
export function buildRows(points: Point[], edits: Edits, added: AddedRow[]): Row[] {
  return SECTIONS.flatMap(([section]) => {
    const here = points.filter((p) => p.category === section);
    const sure: Row[] = here.filter((p) => p.label === "confirmed").map((p) => ({ id: p.id, section, text: p.title, origin: p.from === "reply" ? "reply" : "client", quote: p.spans[0]?.text }));
    const base: Row[] = sure.length ? sure : [{ id: `open-${section}`, section, text: TBC, origin: "open" }];
    const rows = base.flatMap((r): Row[] => {
      const edit = edits[r.id];
      if (edit === undefined || edit.trim() === r.text) return [r];
      if (!edit.trim()) return r.origin === "open" ? [r] : []; // clearing a line removes it
      return [{ ...r, text: edit.trim(), origin: "you", quote: undefined }];
    });
    const own = added.filter((a) => a.section === section && a.text.trim()).map((a): Row => ({ ...a, text: a.text.trim(), origin: "you" }));
    const all = [...rows, ...own];
    return all.length > 1 ? all.filter((r) => r.origin !== "open") : all.length ? all : [{ id: `open-${section}`, section, text: TBC, origin: "open" }];
  });
}

export const SOURCE_NOTE: Record<Origin, string> = { client: "From the client’s message", reply: "From the client’s reply", you: "Added by you", open: "Needs an answer" };

export function briefText(rows: Row[], questions: Question[]): string {
  const body = SECTIONS.map(([s, name]) => {
    const lines = rows.filter((r) => r.section === s).map((r) => `- ${r.text}${r.origin === "you" ? " (our note, not from the client)" : r.quote ? ` (${r.origin === "reply" ? "client replied" : "client said"}: “${r.quote}”)` : ""}`);
    return `${name.toUpperCase()}\n${lines.join("\n")}`;
  }).join("\n\n");
  return `DRAFT PROJECT BRIEF\n\n${body}${questions.length ? `\n\nSTILL OPEN\n${questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n")}` : ""}\n`;
}

export const checklistRows = (rows: Row[]) => rows.filter((r) => (r.section === "page" || r.section === "feature") && r.origin !== "open");

export function checklistText(rows: Row[], done: Set<string>, questions: Question[]): string {
  const list = checklistRows(rows).map((r) => `[${done.has(r.id) ? "x" : " "}] ${r.text}${r.origin === "you" ? " (our note, not from the client)" : ""}`);
  return `DELIVERABLES\n${list.join("\n") || TBC}${questions.length ? `\n\nTO BE CONFIRMED\n${questions.map((q) => `[ ] ${q.text}`).join("\n")}` : ""}\n`;
}

export function questionsText(questions: Question[]): string {
  return `Hi! Thank you for your message. Before we start, could you help us with ${questions.length === 1 ? "one thing" : "a few things"}?\n\n${questions.map((q, i) => `${i + 1}. ${q.text}`).join("\n")}\n\nThank you!\n`;
}
