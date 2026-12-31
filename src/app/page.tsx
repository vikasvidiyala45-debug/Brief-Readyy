import { MessageView } from "@/components/MessageView";
import { Workspace } from "@/components/Workspace";
import { buildReview } from "@/lib/engine/review";
import { SAMPLES } from "@/lib/samples";

export default function Home() {
  const text = SAMPLES[0].text;
  const { points } = buildReview(text, null); // the example is real output from our rules, not a picture
  const gaps = points.filter((p) => p.label === "missing");
  return (
    <Workspace
      intro={<div className="grid gap-4">
        <h1 className="text-4xl sm:text-5xl">See what your client <span style={{ background: "linear-gradient(var(--yes),var(--yes)) 0 85%/100% 40% no-repeat" }}>really said</span></h1>
        <p className="text-xl max-w-[34rem]">BriefReady marks what is confirmed and what is unclear, and tells you what to ask before you start.</p>
      </div>}
      example={<section aria-labelledby="ex" className="rounded-lg p-6 sm:p-8 self-start" style={{ background: "var(--wash)" }}>
        <h2 id="ex" className="text-xl pb-3">An example, already checked</h2>
        <MessageView text={text} points={points} />
        <p className="flex flex-wrap items-center gap-2 pt-4"><span className="tag confirmed">Confirmed</span><span className="tag unclear">Unclear</span></p>
        <h3 className="pt-6 pb-2">Never mentioned, so you should ask</h3>
        <ul className="flex flex-wrap gap-2">{gaps.map((g) => <li key={g.id} className="tag missing !whitespace-normal">{g.title}</li>)}</ul>
      </section>}
    />
  );
}
