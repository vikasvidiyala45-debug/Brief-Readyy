"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { briefText, buildRows, checklistText, TBC, type AddedRow, type Edits, type Row } from "@/lib/brief";
import { buildReview } from "@/lib/engine/review";
import { applyAnswers, type Answers } from "@/lib/rules/answers";
import { makeQuestions } from "@/lib/rules/questions";
import { MIN_LENGTH, type Notice, type Review } from "@/lib/types";
import { BriefEditor, type EditTools } from "./BriefEditor";
import { Checklist } from "./Checklist";
import { CopyButton } from "./CopyButton";
import { MessageView } from "./MessageView";
import { PasteBox } from "./PasteBox";
import { PointList } from "./PointList";
import { Questions } from "./Questions";

const NOTICES: Record<Notice, string> = {
  ai_off: "Checked with our own rules only, because AI is not switched on. Unusual wording may be missed.",
  ai_timeout: "The AI took too long, so we used our own rules only. Unusual wording may be missed.",
  ai_busy: "The AI is busy right now, so we used our own rules only. Try again in a minute for a fuller check.",
  ai_failed: "The AI could not finish, so we used our own rules only. Unusual wording may be missed.",
  offline: "We could not reach the server, so this check ran in your browser with our own rules only.",
};
const TABS = ["Review", "Questions", "Brief", "Checklist"] as const;
type Tab = (typeof TABS)[number];

export function Workspace({ intro, example }: { intro: ReactNode; example: ReactNode }) {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("Review");
  const [active, setActive] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [edits, setEdits] = useState<Edits>({});
  const [added, setAdded] = useState<AddedRow[]>([]);
  const [done, setDone] = useState<Set<string>>(new Set());
  const top = useRef<HTMLHeadingElement>(null);
  const nextId = useRef(1);

  const points = useMemo(() => (review ? applyAnswers(review.points, answers) : []), [review, answers]);
  const questions = useMemo(() => makeQuestions(points), [points]);
  const rows = useMemo(() => buildRows(points, edits, added), [points, edits, added]);
  const worked = Object.keys(answers).length + Object.keys(edits).length + added.length > 0;

  useEffect(() => { if (review) top.current?.focus(); }, [review]);
  useEffect(() => {
    if (!worked) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [worked]);

  async function check(message: string) {
    if (busy) return;
    if (message.trim().length < MIN_LENGTH) { setError(message.trim() ? "This message is too short to check. Please paste a little more." : "Please paste a message first."); return; }
    setBusy(true); setError("");
    let result: Review | null = null;
    try {
      const res = await fetch("/api/analyse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: message }), signal: AbortSignal.timeout(28_000) });
      if (res.ok) result = await res.json();
      else if (res.status < 500) { setError((await res.json().catch(() => null))?.error ?? "Something went wrong. Please try again."); setBusy(false); return; }
    } catch { /* fall through to the rules in the browser */ }
    setReview(result ?? buildReview(message, null, "offline"));
    setChecked(message); setTab("Review"); setActive(null); setAnswers({}); setEdits({}); setAdded([]); setDone(new Set()); setBusy(false);
  }

  function restart() {
    if (worked && !confirm("Start again? Your edits and replies will be cleared.")) return;
    setReview(null); setAnswers({}); setEdits({}); setAdded([]); setDone(new Set()); setError("");
  }
  const calm = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;
  function pickPoint(id: string) {
    setActive(id);
    document.querySelector(`[data-ids~="${id}"]`)?.scrollIntoView({ block: "center", behavior: calm() });
  }
  function pickQuote(id: string) {
    setActive(id); setTab("Review");
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`point-${id}`)?.scrollIntoView({ block: "center", behavior: calm() })));
  }

  const tools: EditTools = {
    edit: (id, t) => (id.startsWith("own-") ? setAdded((a) => a.map((r) => (r.id === id ? { ...r, text: t } : r))) : setEdits((e) => ({ ...e, [id]: t }))),
    add: (section) => { const id = `own-${nextId.current++}`; setAdded((a) => [...a, { id, section, text: "New line" }]);
      setTimeout(() => { const el = document.querySelector<HTMLTextAreaElement>(`[data-panel] section textarea.line-edit[data-new="${id}"]`); el?.focus(); }); },
    reset: (id) => (id.startsWith("own-") ? setAdded((a) => a.filter((r) => r.id !== id)) : setEdits(({ [id]: _gone, ...rest }) => rest)),
    draft: (r: Row) => (r.id.startsWith("own-") ? added.find((a) => a.id === r.id)?.text ?? r.text : edits[r.id] ?? r.text),
  };

  if (!review) return (
    <div className="wrap grid gap-x-14 gap-y-10 lg:grid-cols-2 pt-6 lg:pt-12">
      <div className="grid gap-7 content-start">{intro}<PasteBox text={text} setText={setText} busy={busy} error={error} onCheck={check} /></div>
      {example}
    </div>
  );

  const n = (l: string) => points.filter((p) => p.label === l).length;
  const panel: Record<Tab, ReactNode> = {
    Review: <PointList points={points} active={active} onPick={pickPoint} />,
    Questions: <Questions questions={questions} points={points} answers={answers} setAnswer={(k, t) => setAnswers(({ [k]: _old, ...rest }) => (t === null ? rest : { ...rest, [k]: t }))} />,
    Brief: <><div className="flex flex-wrap gap-3 pb-5 no-print"><CopyButton text={briefText(rows, questions)} main>Copy brief</CopyButton><button type="button" className="btn" onClick={() => print()}>Print or save as PDF</button></div><BriefEditor rows={rows} tools={tools} /></>,
    Checklist: <><div className="pb-5"><CopyButton text={checklistText(rows, done, questions)} main>Copy checklist</CopyButton></div><Checklist rows={rows} questions={questions} done={done} tools={tools} toggle={(id) => setDone((d) => { const s = new Set(d); if (!s.delete(id)) s.add(id); return s; })} /></>,
  };
  return (
    <div className="wrap pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <h1 ref={top} tabIndex={-1} className="text-3xl outline-none">{n("confirmed")} confirmed, {n("unclear")} unclear, {n("missing")} missing</h1>
        <button type="button" className="btn no-print" onClick={restart}>Check another message</button>
      </div>
      {(review.notice || review.blocked > 0) && <div role="status" className="notice mb-6 no-print">
        {review.notice && <p>{NOTICES[review.notice]}</p>}
        {review.blocked > 0 && <p>The Quote Lock blocked {review.blocked} AI {review.blocked === 1 ? "suggestion" : "suggestions"} that did not match the client’s words.</p>}
      </div>}
      <div className="results grid gap-x-12 gap-y-8 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-start">
        <section aria-labelledby="orig" className="lg:sticky lg:top-6 lg:max-h-[92vh] lg:overflow-y-auto rounded-lg p-5" style={{ background: "var(--wash)" }}>
          <h2 id="orig" className="text-xl pb-2">What the client wrote</h2>
          <MessageView text={checked} points={points} active={active} onPick={pickQuote} />
          <p className="quiet pt-3 no-print">Green is confirmed. Yellow with a wavy line is unclear. Click a highlight to see why.</p>
        </section>
        <div>
          <div role="tablist" aria-label="Results" className="tabs" onKeyDown={(e) => {
            const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!step) return;
            const t = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length]; setTab(t); document.getElementById(`tab-${t}`)?.focus();
          }}>
            {TABS.map((t) => <button key={t} id={`tab-${t}`} role="tab" type="button" aria-selected={tab === t} aria-controls="panel" tabIndex={tab === t ? 0 : -1} onClick={() => setTab(t)}>{t}{t === "Questions" ? ` (${questions.length})` : ""}</button>)}
          </div>
          <div id="panel" data-panel role="tabpanel" aria-labelledby={`tab-${tab}`} className="pt-5">{panel[tab]}</div>
        </div>
      </div>
      <p className="quiet pt-8 no-print">Nothing here is saved. If you close or refresh this page, it is gone. {rows.some((r) => r.text === TBC) ? "Parts marked “To be confirmed” still need the client’s answer." : ""}</p>
    </div>
  );
}
