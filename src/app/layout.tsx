import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource/atkinson-hyperlegible/latin-400.css";
import "@fontsource/atkinson-hyperlegible/latin-400-italic.css";
import "@fontsource/atkinson-hyperlegible/latin-700.css";
import "./globals.css";

export const metadata: Metadata = { title: "BriefReady: see what your client really said", description: "Paste a client’s message. See what is confirmed, what is unclear and what is missing, with the client’s own words as proof." };
export const viewport: Viewport = { themeColor: "#6d1b52" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="bar">
          <Link href="/" className="brand">Brief<mark>Ready</mark></Link>
          <nav aria-label="Main"><Link href="/">Check a message</Link><Link href="/about">How it works</Link></nav>
        </header>
        <main id="main">{children}</main>
        <footer className="foot">
          <p>Made by Vidiyala Vikas, Adigopula Susaadhana and Allada Geethika.</p>
          <p>Every result is a draft. Please check it before you send it. <Link href="/about#privacy">What happens to your text</Link></p>
        </footer>
      </body>
    </html>
  );
}
