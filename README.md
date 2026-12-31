# BriefReady

Paste a client's message. BriefReady shows what is **Confirmed**, what is **Unclear** and what is **Missing**, then gives you a brief, a checklist and questions to send. You can edit all of it.

**Live link:** https://brief-readyy-rho.vercel.app

## What it does
- Shows the client's message with every quote highlighted. Click a point to see its words, or click the words to see the point.
- Flags vague words such as "modern", "simple" and "ASAP", and says why they are vague.
- Asks at most seven questions, most important first.
- Copies the brief, checklist or questions. The brief can also be printed or saved as a PDF.

**The three improvements we named in Round 1**
1. **Add the client's answer.** Paste a reply under a question. A clear reply becomes Confirmed. A vague reply stays open.
2. **Show who said it.** Anything you type is marked "Added by you", also in the copied text.
3. **Catch mismatches.** "Three pages" and later "five pages" are shown together with a question.

## Run it on your computer
You need Node.js 20.9 or newer.

    npm install
    npm run dev

Open http://localhost:3000. It works without an AI key, using our own rules. To add AI, copy `.env.example` to `.env.local` and paste your Gemini key.

## Test it
    npm test            # rules, Quote Lock and server
    npm run eval        # scores on the 20 test messages
    npm run test:e2e    # full journey in Chrome, computer and phone sizes

## What we used
| Item | Purpose |
|---|---|
| Next.js, React, TypeScript, Tailwind CSS | Website and server |
| Zod | Checks the shape of all data |
| Google Gemini API | Optional AI reading. The model name is set in `GEMINI_MODEL` |
| Vitest, Playwright | Tests |
| Atkinson Hyperlegible | Font (SIL Open Font License, through Fontsource) |
| Vercel | Hosting |

We use no database, no template and no outside dataset.

## AI disclosure
Claude, an AI assistant made by Anthropic, wrote the first version of this code, the tests, the test messages and these documents, following our Round 1 plan. Each member's own work is listed in [docs/CONTRIBUTIONS.md](docs/CONTRIBUTIONS.md). While planning Round 2 we looked at three public entries for the same problem to see their features. We did not use their code, text, fonts or colours.

## More
[How it is built](docs/ARCHITECTURE.md) · [How to deploy](docs/DEPLOY.md) · [Test report](docs/TEST-REPORT.md) · [User feedback](docs/USER-FEEDBACK.md)
