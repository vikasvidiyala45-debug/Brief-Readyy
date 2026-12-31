"use client";
import { useState } from "react";

export function CopyButton({ text, children, main }: { text: string; children: string; main?: boolean }) {
  const [state, setState] = useState<"" | "ok" | "no">("");
  async function copy() {
    let ok = true;
    try { await navigator.clipboard.writeText(text); }
    catch { // older phones and blocked clipboards
      const t = document.createElement("textarea");
      t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.append(t); t.select();
      ok = document.execCommand("copy"); t.remove();
    }
    setState(ok ? "ok" : "no");
    setTimeout(() => setState(""), 2500);
  }
  return <button type="button" className={`btn${main ? " main" : ""}`} onClick={copy}><span aria-live="polite">{state === "ok" ? "Copied" : state === "no" ? "Could not copy" : children}</span></button>;
}
