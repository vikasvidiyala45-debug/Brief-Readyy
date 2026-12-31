"use client";
import { checklistRows, type Row } from "@/lib/brief";
import type { Question } from "@/lib/types";
import { LineEdit, type EditTools } from "./BriefEditor";

export function Checklist({ rows, questions, done, toggle, tools }: { rows: Row[]; questions: Question[]; done: Set<string>; toggle: (id: string) => void; tools: EditTools }) {
  const list = checklistRows(rows);
  return (
    <div className="grid gap-6">
      <section aria-label="Things to deliver"><h3 className="text-lg pb-1">Things to deliver</h3>
        {!list.length && <p className="quiet">The client has not confirmed any pages or features yet.</p>}
        {list.map((r) => <div key={r.id} className="brief-row flex items-start gap-x-3 py-1">
          <input type="checkbox" className="mt-2 size-5" style={{ accentColor: "var(--plum)" }} checked={done.has(r.id)} onChange={() => toggle(r.id)} aria-label={`Done: ${r.text}`} />
          <LineEdit row={r} tools={tools} label="Deliverable" />{r.origin === "you" && <span className="origin you">Added by you</span>}
        </div>)}
        <button type="button" className="link" onClick={() => tools.add("feature")}>Add an item</button>
      </section>
      {questions.length > 0 && <section aria-label="To be confirmed"><h3 className="text-lg pb-1">To be confirmed first</h3>
        <ul className="grid gap-2">{questions.map((q) => <li key={q.key} className="flex gap-3"><span className="tag missing self-start">Open</span><span>{q.text}</span></li>)}</ul></section>}
    </div>
  );
}
