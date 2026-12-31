import { describe, expect, test } from "vitest";
import { briefText, buildRows } from "@/lib/brief";
import { buildReview } from "@/lib/engine/review";
import { applyAnswers } from "@/lib/rules/answers";
import { makeQuestions } from "@/lib/rules/questions";
import { SAMPLES } from "@/lib/samples";

const bakery = buildReview(SAMPLES[0].text, null).points;

describe("Rules", () => {
  test("an opening date is not treated as the work deadline", () => {
    expect(bakery.find((p) => p.title.includes("14 February"))?.label).toBe("unclear");
  });
  test("a friendly look is vague, but mobile friendly is a clear request", () => {
    const vague = (t: string) => buildReview(t, null).points.filter((p) => p.label === "unclear").map((p) => p.title);
    expect(vague("We need a website that feels friendly.")).toEqual(["Look and feel: “friendly”"]);
    expect(vague("We need a user-friendly website.")).toEqual(["Ease of use: “user-friendly”"]);
    expect(vague("We need a mobile friendly website.")).toEqual([]);
  });
  test("never asks more than seven questions, and scope comes before style", () => {
    const q = makeQuestions(bakery);
    expect(q.length).toBeLessThanOrEqual(7);
    expect(q[0].text).toContain("online ordering"); expect(q.at(-1)!.key).toBe("style");
  });
  test("a complete request leaves nothing open", () => expect(makeQuestions(buildReview(SAMPLES[3].text, null).points)).toEqual([]));
});

describe("Improvement 1: the client's answer", () => {
  test("an exact date settles every deadline point at once", () => {
    const p = applyAnswers(bakery, { deadline: "By 10 February 2027 please" });
    expect(p.filter((x) => x.category === "deadline").map((x) => [x.label, x.spans[0].source])).toEqual([["confirmed", "reply"]]);
  });
  test("a vague answer stays open", () => {
    expect(applyAnswers(bakery, { deadline: "As soon as possible" }).filter((x) => x.category === "deadline").every((x) => x.label === "unclear")).toBe(true);
    expect(applyAnswers(bakery, { budget: "Not too much" }).find((x) => x.category === "budget")?.label).toBe("unclear");
  });
  test("'no' moves a feature to the things left out", () => {
    expect(applyAnswers(bakery, { "feature:online ordering": "No, later" }).find((x) => x.from === "reply")?.title).toBe("Not in the first version: Online ordering");
  });
});

test("Improvement 2: a builder's own words are always marked", () => {
  const rows = buildRows(bakery, { "open-budget": "₹30,000" }, []);
  expect(rows.find((r) => r.section === "budget")?.origin).toBe("you");
  expect(briefText(rows, [])).toContain("₹30,000 (our note, not from the client)");
});

describe("Improvement 3: mismatches", () => {
  const at = (t: string) => buildReview(t, null).points.find((p) => p.id.startsWith("conflict-"));
  test("page counts", () => expect(at("We need three pages. Sorry, five pages.")?.spans).toHaveLength(2));
  test("budgets", () => expect(at("Budget is ₹20,000. Budget is ₹35,000.")?.category).toBe("budget"));
  test("deadlines", () => expect(at("It must be ready by 3 March. It must be ready by 9 March.")?.category).toBe("deadline"));
  test("wanted and not wanted", () => expect(at("We need a blog. We do not want a blog.")?.label).toBe("unclear"));
  test("a price range is not a mismatch", () => expect(at("Budget is ₹20,000 to ₹35,000.")).toBeUndefined());
});

test("nothing unproven reaches the brief", () => {
  const text = briefText(buildRows(buildReview("Build a modern website quickly.", null).points, {}, []), []);
  expect(text).not.toMatch(/modern|quickly/); expect(text).toContain("DEADLINE\n- To be confirmed");
});
