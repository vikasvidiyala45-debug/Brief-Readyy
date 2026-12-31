import { describe, expect, test } from "vitest";
import { maskPrivate } from "@/lib/engine/mask";
import { locate, quoteLock } from "@/lib/engine/quote-lock";
import { buildReview } from "@/lib/engine/review";
import type { Suggestion } from "@/lib/types";

const ai = (s: Partial<Suggestion>): Suggestion => ({ from: "ai", category: "feature", title: "Login", quote: "login", ...s });
const one = (text: string, s: Partial<Suggestion>) => quoteLock(text, [ai(s)]);

describe("Quote Lock", () => {
  test("blocks a quote the client never wrote", () => {
    const r = one("We need a website.", { title: "Payments", quote: "online payments" });
    expect(r.points).toEqual([]); expect(r.blocked).toBe(1);
  });
  test("blocks a number that is not in the quote", () => {
    expect(one("We need some pages.", { category: "page", title: "5 pages", quote: "some pages" }).blocked).toBe(1);
  });
  test("accepts the same number written as a word", () => {
    expect(one("We need five pages.", { category: "page", title: "5 pages", quote: "five pages" }).points[0].label).toBe("confirmed");
  });
  test("blocks an invented month", () => {
    expect(one("Finish it by 3 March.", { category: "deadline", title: "Ready by 3 April", quote: "by 3 March" }).blocked).toBe(1);
  });
  test("the AI cannot trim off 'maybe'", () => {
    expect(one("Maybe online ordering too.", { title: "Online ordering", quote: "online ordering" }).points[0].label).toBe("unclear");
  });
  test("the AI cannot trim off 'no'", () => {
    const p = one("We need a shop. No login for users.", {}).points[0];
    expect(p.category).toBe("constraint"); expect(p.title).toBe("Not included: Login"); expect(p.spans[0].text).toBe("No login");
  });
  test("a title that drifts is replaced by the client's words", () => {
    expect(one("We want a place to sell shoes.", { title: "Advanced analytics suite", quote: "sell shoes" }).points[0].title).toBe("sell shoes");
  });
  test("ignores spacing and quote-mark style only, and returns original positions", () => {
    const text = "It’s a\n  menu   page";
    expect(locate(text, "It's a menu page")).toEqual({ start: 0, end: text.length });
    expect(locate(text, "It's a Menu page")).toBeNull();
  });
  test("does not find a word inside another word", () => expect(locate("We are happy", "app")).toBeNull());
  test("when rules and AI disagree, the careful label wins", () => {
    const r = buildReview("We need a website with a contact form.", [ai({ title: "Contact form", quote: "contact form", unclear: true, reason: "No fields listed.", question: "Which fields?" })]);
    expect(r.points.filter((p) => p.title === "Contact form").map((p) => p.label)).toEqual(["unclear"]);
  });
});

test("private details are hidden without moving any other character", () => {
  const text = "Call 98765 43210 or mail me@shop.in or pay ravi@okaxis. Budget 50000. Ready 10 March 2027.";
  const out = maskPrivate(text);
  expect(out).toHaveLength(text.length);
  expect(out).not.toMatch(/98765|shop\.in|okaxis/);
  expect(out).toContain("Budget 50000. Ready 10 March 2027.");
});
