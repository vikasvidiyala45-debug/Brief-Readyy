import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "How BriefReady works" };

export default function About() {
  return (
    <article className="wrap pt-6 lg:pt-12"><div className="max-w-[42rem] grid gap-4 [&_h2]:text-2xl [&_h2]:pt-7 [&_li]:pl-1 [&_ol]:list-decimal [&_ul]:list-disc [&_ol]:pl-6 [&_ul]:pl-6 [&_li]:py-1">
      <h1 className="text-4xl">How BriefReady works</h1>
      <p>A guess looks just like a fact once it is typed into a neat brief. BriefReady keeps the two apart.</p>
      <h2>The three labels</h2>
      <ul>
        <li><span className="tag confirmed">Confirmed</span> The client said it clearly, and we can show the words.</li>
        <li><span className="tag unclear">Unclear</span> The client mentioned it, but it can mean different things.</li>
        <li><span className="tag missing">Missing</span> It matters, but the client never mentioned it.</li>
      </ul>
      <h2>The Quote Lock</h2>
      <p>AI can suggest a point, but it cannot confirm one. Our own code does these checks first:</p>
      <ol>
        <li>The quote must be in the client’s message, word for word. If it is not, the point is dropped.</li>
        <li>Any number or month in the point must also be in the quote.</li>
        <li>We read the words around the quote. “Maybe online ordering” stays Unclear, and “no login” becomes something left out.</li>
        <li>If the message says two different things, we show both and ask.</li>
      </ol>
      <h2 id="privacy">What happens to your text</h2>
      <ul>
        <li>BriefReady does not save your message or write it to its logs. Refreshing the page clears everything.</li>
        <li>When AI is switched on, your message goes to Google’s Gemini API. On Google’s free plan, Google may use the text to improve its products, so please don’t paste secrets.</li>
        <li>We hide email addresses, UPI IDs and phone numbers before the text goes to the AI. We do not hide names or street addresses, so remove those yourself.</li>
      </ul>
      <h2>What it cannot do</h2>
      <ul>
        <li>A quote proves the client wrote the words. It does not prove we understood them. Please read every point.</li>
        <li>It works best with English messages about websites and apps.</li>
        <li>Without AI, our rules only know common pages, features and phrases, and will miss unusual ones.</li>
      </ul>
      <p className="pt-4"><Link className="btn main" href="/">Check a message</Link></p>
    </div></article>
  );
}
