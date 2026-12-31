"use client";
import { useState } from "react";
import { questionsText } from "@/lib/brief";
import type { Answers } from "@/lib/rules/answers";
import type { Point, Question } from "@/lib/types";
import { CopyButton } from "./CopyButton";

export function Questions({ questions, points, answers, setAnswer }: { questions: Question[]; points: Point[]; answers: Answers; setAnswer: (key: string, text: string | null) => void }) {
  const settled = points.filter((p) => p.from === "reply");
  return (
    <div className="grid gap-5">
      {questions.length ? <>
        <div className="flex flex-wrap items-center justify-between gap-3"><p>The most important questions come first.</p><CopyButton text={questionsText(questions)} main>Copy questions</CopyButton></div>
        <ol className="grid">{questions.map((q, i) => <Ask key={q.key} n={i + 1} q={q} saved={answers[q.key]} save={(t) => setAnswer(q.key, t)} />)}</ol>
      </> : <p className="notice">No open questions. Read the brief once more before you send it.</p>}
      {settled.length > 0 && <section><h3 className="text-lg pb-1">Answered by the client</h3>
        {settled.map((p) => <div key={p.id} className="flex flex-wrap justify-between gap-x-4 py-2 border-b" style={{ borderColor: "var(--line)" }}><span>{p.question}<br /><strong>“{p.spans[0].text}”</strong></span><button type="button" className="link" onClick={() => setAnswer(p.key!, null)}>Undo<span className="sr-only"> answer to: {p.question}</span></button></div>)}
      </section>}
    </div>
  );
}

function Ask({ n, q, saved, save }: { n: number; q: Question; saved?: string; save: (t: string) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(saved ?? "");
  return (
    <li className="grid gap-1 py-4 border-b" style={{ borderColor: "var(--line)" }}>
      <p><strong>{n}. {q.text}</strong></p>
      <p className="quiet">{q.why}</p>
      {open ? (
        <form className="flex flex-wrap gap-2 pt-1" onSubmit={(e) => { e.preventDefault(); if (text.trim()) save(text); }}>
          <label className="sr-only" htmlFor={`a-${n}`}>Client’s reply to: {q.text}</label>
          <input id={`a-${n}`} autoFocus className="field" style={{ flex: "1 1 14rem", width: "auto" }} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the client’s reply" />
          <button className="btn main" disabled={!text.trim()}>Save reply</button>
        </form>
      ) : <div><button type="button" className="link" onClick={() => setOpen(true)}>{saved ? "Change the client’s reply" : "Add the client’s reply"}</button></div>}
    </li>
  );
}
