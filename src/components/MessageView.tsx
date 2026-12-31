"use client";
import type { Label, Point } from "@/lib/types";

interface Piece { start: number; end: number; ids: string[]; label?: Label }

/** Cuts the message where quotes begin and end, so overlapping quotes also display correctly. */
export function cutMessage(text: string, points: Point[]): Piece[] {
  const spans = points.flatMap((p) => p.spans.filter((s) => s.source === "request").map((s) => ({ ...s, id: p.id, label: p.label })));
  const edges = [...new Set([0, text.length, ...spans.flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b);
  return edges.slice(1).map((end, i) => {
    const start = edges[i];
    const over = spans.filter((s) => s.start <= start && s.end >= end).sort((a, b) => a.end - a.start - (b.end - b.start));
    return { start, end, ids: over.map((o) => o.id), label: over[0]?.label };
  });
}

export function MessageView({ text, points, active, onPick }: { text: string; points: Point[]; active?: string | null; onPick?: (id: string) => void }) {
  return (
    <p className="message">
      {cutMessage(text, points).map((s) => {
        const words = text.slice(s.start, s.end);
        if (!s.ids.length) return <span key={s.start}>{words}</span>;
        const cls = `hl ${s.label}${active && s.ids.includes(active) ? " on" : ""}`;
        return onPick
          ? <span key={s.start} role="button" tabIndex={0} className={cls} data-ids={s.ids.join(" ")} aria-label={`${words}, ${s.label}`} onClick={() => onPick(s.ids[0])} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(s.ids[0]); } }}>{words}</span>
          : <span key={s.start} className={cls} style={{ cursor: "text" }}>{words}</span>;
      })}
    </p>
  );
}
