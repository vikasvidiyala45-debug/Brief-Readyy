import { expect, test } from "vitest";
import messages from "../data/test-messages.json";
import { buildReview } from "@/lib/engine/review";

const near = (a: string, b: string) => a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase());

test("rules only, on the 20 labelled messages", () => {
  let confirmed = 0, wrong = 0, wantC = 0, gotC = 0, wantU = 0, gotU = 0, wantM = 0, gotM = 0, quoted = 0;
  const notes: string[] = [];
  for (const m of messages) {
    const { points } = buildReview(m.text, null);
    const c = points.filter((p) => p.label === "confirmed"), u = points.filter((p) => p.label === "unclear"), x = points.filter((p) => p.label === "missing").map((p) => p.key);
    for (const p of c) {
      confirmed++;
      if (p.spans.every((s) => m.text.slice(s.start, s.end) === s.text)) quoted++;
      if (!m.confirmed.some((e) => near(p.spans[0].text, e))) { wrong++; notes.push(`#${m.id} wrongly confirmed: ${p.title}`); }
    }
    const check = (list: string[], pool: typeof c, label: string) => list.filter((e) => { const ok = pool.some((p) => p.spans.some((s) => near(s.text, e))); if (!ok) notes.push(`#${m.id} ${label} not found: ${e}`); return ok; }).length;
    wantC += m.confirmed.length; gotC += check(m.confirmed, c, "confirmed");
    wantU += m.unclear.length; gotU += check(m.unclear, u, "unclear");
    wantM += m.missing.length; gotM += m.missing.filter((k) => { const ok = x.includes(k); if (!ok) notes.push(`#${m.id} gap not found: ${k}`); return ok; }).length;
    for (const k of x) if (!m.missing.includes(k!)) notes.push(`#${m.id} extra gap: ${k}`);
  }
  const pc = (a: number, b: number) => `${a} of ${b} (${Math.round((a / b) * 100)}%)`;
  console.log(["", `Confirmed points with an exact quote: ${pc(quoted, confirmed)}`, `Wrongly marked Confirmed: ${pc(wrong, confirmed)}`, `Confirmed details found: ${pc(gotC, wantC)}`, `Unclear wording found: ${pc(gotU, wantU)}`, `Gaps found: ${pc(gotM, wantM)}`, ...notes, ""].join("\n"));
  expect(quoted).toBe(confirmed);
  expect(wrong / confirmed).toBeLessThan(0.05);
  expect(gotM / wantM).toBeGreaterThanOrEqual(0.8);
});
