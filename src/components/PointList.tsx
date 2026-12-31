"use client";
import type { Label, Point } from "@/lib/types";

const NAMES: Record<Label, string> = { confirmed: "Confirmed", unclear: "Unclear", missing: "Missing" };

export function PointList({ points, active, onPick }: { points: Point[]; active: string | null; onPick: (id: string) => void }) {
  return (
    <div>
      {(["confirmed", "unclear", "missing"] as Label[]).map((label) => {
        const here = points.filter((p) => p.label === label);
        return (
          <section key={label} aria-label={NAMES[label]} className="mb-7">
            <h3 className="pb-2"><span className={`tag ${label} !text-base`}>{NAMES[label]}: {here.length}</span></h3>
            {!here.length && <p className="quiet">{label === "confirmed" ? "Nothing is confirmed yet. The questions will help." : "Nothing here."}</p>}
            {here.map((p) => {
              const inside = (<>
                <strong>{p.title}</strong>
                  {p.spans.map((s, i) => <span key={i}>{s.source === "reply" ? "Client replied: " : ""}“{s.text}”</span>)}
                  {(label !== "confirmed" || p.from === "reply") && <span className="quiet">{p.reason}</span>}
              </>);
              return p.spans.some((s) => s.source === "request")
                ? <button type="button" key={p.id} id={`point-${p.id}`} aria-pressed={active === p.id} className={`point${active === p.id ? " on" : ""}`} onClick={() => onPick(p.id)}>{inside}</button>
                : <div key={p.id} className="point">{inside}</div>;
            })}
          </section>
        );
      })}
    </div>
  );
}
