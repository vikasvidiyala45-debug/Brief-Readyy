"use client";
import { SAMPLES } from "@/lib/samples";
import { MAX_LENGTH, MIN_LENGTH } from "@/lib/types";

export function PasteBox({ text, setText, busy, error, onCheck }: { text: string; setText: (t: string) => void; busy: boolean; error: string; onCheck: (t: string) => void }) {
  const short = text.trim().length < MIN_LENGTH;
  return (
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); onCheck(text); }}>
      <label htmlFor="msg" className="font-bold">Paste your client’s message</label>
      <textarea id="msg" className="field" rows={7} maxLength={MAX_LENGTH} value={text} onChange={(e) => setText(e.target.value)} aria-describedby="msg-help" aria-invalid={!!error}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !busy) onCheck(text); }} placeholder="Copy it from WhatsApp or email and paste it here" />
      <p id="msg-help" className="quiet flex flex-wrap justify-between gap-x-4"><span>Remove anything private first.</span><span>{text.length.toLocaleString("en-IN")} of 5,000</span></p>
      {error && <p role="alert" className="notice font-bold" style={{ color: "var(--gap-ink)" }}>{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn main" disabled={busy}>{busy ? "Checking…" : "Check this message"}</button>
        {short && text.length > 0 && <span className="quiet">Add a little more text.</span>}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1"><span className="quiet">Or try one:</span>
        {SAMPLES.map((s) => <button key={s.name} type="button" className="link" disabled={busy} onClick={() => { setText(s.text); onCheck(s.text); }}>{s.name}</button>)}
      </div>
    </form>
  );
}
