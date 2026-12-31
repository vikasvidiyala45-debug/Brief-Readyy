"use client";
import { SECTIONS, SOURCE_NOTE, TBC, type Row } from "@/lib/brief";
import type { Category } from "@/lib/types";

export interface EditTools { edit: (id: string, text: string) => void; add: (section: Category) => void; reset: (id: string) => void; draft: (r: Row) => string }

export function LineEdit({ row, tools, label }: { row: Row; tools: EditTools; label: string }) {
  return <textarea rows={1} data-new={row.id} className={`line-edit${row.origin === "open" ? " open" : ""}`} aria-label={label} value={tools.draft(row)}
    onFocus={(e) => { if (e.target.value === TBC || e.target.value === "New line") e.target.select(); }} onChange={(e) => tools.edit(row.id, e.target.value.replace(/\n/g, " "))} />;
}

export function BriefEditor({ rows, tools }: { rows: Row[]; tools: EditTools }) {
  return (
    <div className="grid gap-6">
      <p>Click any line to change it. Your own words are marked “Added by you”, so nobody mistakes them for the client’s.</p>
      {SECTIONS.map(([section, name]) => (
        <section key={section} aria-label={name}>
          <h3 className="text-lg">{name}</h3>
          {rows.filter((r) => r.section === section).map((r) => (
            <div key={r.id} className="brief-row flex gap-x-3">
              <LineEdit row={r} tools={tools} label={name} />
              <span className={`origin ${r.origin}`}>{SOURCE_NOTE[r.origin]}{r.origin === "you" && <> <button type="button" className="link !p-0" onClick={() => tools.reset(r.id)}>Undo</button></>}</span>
            </div>
          ))}
          <button type="button" className="link no-print" onClick={() => tools.add(section)}>Add a line<span className="sr-only"> to {name}</span></button>
        </section>
      ))}
    </div>
  );
}
