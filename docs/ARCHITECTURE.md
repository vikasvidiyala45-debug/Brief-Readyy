# How BriefReady is built

    Browser: paste box
       |  POST /api/analyse
    Server: checks length, limits repeated use, keeps the AI key
       |                          \
    Our rules (always run)      Gemini (optional, contact details hidden first)
       \                          /
        Quote Lock: is each quote really in the message?
       |
    Mismatch finder, then missing decisions
       |
    Browser: review, questions, brief, checklist

## Main decisions
**The AI only suggests.** Everything from the AI goes through `src/lib/engine/quote-lock.ts`:
1. The quote must be in the message, word for word. Only spacing and quote-mark style may differ.
2. Numbers and months in the title must be in the quote too.
3. The words around the quote are read. "Maybe" makes it Unclear. "No" makes it something left out.
4. If the title does not match the quote, the client's words replace it.
5. If the rules and the AI disagree, the more careful label wins.

**Rules always run.** If the AI is off, busy or slow (30 seconds), the user still gets a review and is told it was limited. If the server cannot be reached, the same rules run in the browser.

**No database.** Messages are not saved or logged. The cost is that a refresh clears your work, so the page warns you first.

**One file per outside service.** Only `src/lib/engine/ai.ts` knows about Gemini, so changing provider means changing one file.

## Changes from the Round 1 plan
- Round 1 said we would choose an AI plan that does not train on the text. Google's free plan may use text to improve its products. The website says so, and we hide emails, UPI IDs and phone numbers first. A paid plan would remove this gap.
- We first used Gemini 3.8 Flash. On the live site it did not answer within 20 or 30 seconds in three tries, so we moved to Gemini 3.5 Flash-Lite, with Gemini 3.6 Flash as a backup.
- We added domain and hosting to the list of missing decisions.

## Known limits
- A quote proves the words were written, not that we understood them.
- The limit on repeated use is kept in memory, so it is light protection only.
- Names and street addresses are not hidden from the AI.
- The rules know English and common website and app words.
