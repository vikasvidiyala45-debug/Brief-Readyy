# Vikas: server, AI and Quote Lock

**Upload your files first.** Create a public GitHub repository, add Susaadhana and Geethika as collaborators, then upload everything in this folder. Include the hidden files `.gitignore` and `.env.example`.

Your files:
- `src/lib/engine/` Quote Lock, AI connection, hiding contact details
- `src/app/api/` the server
- `tests/quote-lock.test.ts`, `tests/api.test.ts`
- project settings, README and the other docs

Then follow `docs/DEPLOY.md`.

Be ready to explain:
- What happens when the AI invents a quote? (`quoteLock` in `quote-lock.ts`)
- Why can't the AI hide the word "maybe"? (`around` in the same file)
- What happens when Gemini is down? (`ai.ts` returns a notice, and the rules still run)

Something to do yourself: run it with your key on five new messages, and write what the AI got right and wrong in `docs/TEST-REPORT.md`.
