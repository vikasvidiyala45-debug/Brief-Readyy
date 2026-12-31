# Test report

Run on 31 December 2026, **without an AI key** (our own rules only).

## Automatic tests
- 33 of 33 rule, Quote Lock and server tests pass (`npm test`).
- 6 of 6 browser tests pass in Chrome: 3 journeys, each at computer size and at 360 px phone size (`npm run test:e2e`).

The AI in these tests is a stand-in that sends invented quotes, errors and time-outs. **The real Gemini connection still has to be tested with our key.**

## Scores on our 20 test messages (`npm run eval`)
| Measure | Round 1 goal | First run | After fixes |
|---|---|---|---|
| Confirmed points with an exact quote | 100% | 69 of 69 | 73 of 73 |
| Points wrongly marked Confirmed | under 5% | 0 of 69 * | 1 of 73 (1%) |
| Confirmed details found | none set | 63 of 68 (93%) | 67 of 68 (99%) |
| Unclear wording found | none set | 25 of 26 (96%) | 26 of 26 (100%) |
| Important gaps found | at least 80% | 76 of 80 (95%) | 79 of 80 (99%) |

\* The score missed one real mistake. "We don't need a mobile app" was read as the project. We found it by reading the results, and fixed it.

**Read these scores with care.** The test messages and labels were first written with Claude, and the rules were improved using the same messages. New messages will score lower. A fair test needs real messages, labelled by two of us before running the tool.

## Mistakes that remain
- Message 8: "portfolio site" counts as wrongly confirmed because our label left it out. The tool looks right here.
- Message 15: "A3 size" is not picked up, and the tool asks about pages for a poster.
- Message 18: "talk next week" is a meeting, but the tool treats it as the timing of the work.

## Not measured yet
- Time saved, and which questions people would send (see USER-FEEDBACK.md)
- Results with the real AI

## Our own tests with Gemini
| Message | What it got right | What it got wrong | Tested by |
|---|---|---|---|
| | | | |
