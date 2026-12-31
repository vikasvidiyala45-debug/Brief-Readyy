import { afterEach, describe, expect, test, vi } from "vitest";
import { POST } from "@/app/api/analyse/route";

let ip = 0;
const send = (body: unknown, who = `ip${ip++}`) => POST(new Request("http://x/api/analyse", { method: "POST", headers: { "x-forwarded-for": who }, body: typeof body === "string" ? body : JSON.stringify(body) }));
const reply = (points: unknown[]) => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ points }) }] } }] }));
const text = "We need a website with a contact form. Call 9876543210.";
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("POST /api/analyse", () => {
  test("refuses empty, long and broken input", async () => {
    for (const b of [{ text: "  " }, { text: "a".repeat(5001) }, {}, "not json"]) expect((await send(b)).status).toBe(400);
  });
  test("works without a key", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(await (await send({ text })).json()).toMatchObject({ engine: "rules", notice: "ai_off" });
  });
  test("uses AI points, blocks invented ones, and hides the phone number", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test");
    const call = vi.fn(async (_u: string, _o: RequestInit) => reply([{ category: "feature", title: "Online payment", quote: "accept cards", unclear: false }]));
    vi.stubGlobal("fetch", call);
    expect(await (await send({ text })).json()).toMatchObject({ engine: "ai+rules", blocked: 1 });
    expect(String(call.mock.calls[0][1].body)).not.toContain("9876543210");
    expect(call.mock.calls[0][0]).not.toContain("test");
  });
  test("never shows broken text from the AI", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test");
    vi.stubGlobal("fetch", async () => reply([{ category: "feature", title: "vet profiles", quote: "vet profiles", unclear: true, reason: "It is tentative.sO unclear.sCis it?", question: "Do you want it?lQYes?" }]));
    const { points } = await (await send({ text: "We need a website with vet profiles." })).json();
    const p = points.find((x: { title: string }) => x.title === "Vet profiles");
    expect(p.reason).toBe("The wording could mean more than one thing.");
    expect(p.question).toBe("Do you want vet profiles in the first version, or can it come later?");
  });
  test.each([["busy", 429, "ai_busy"], ["bad key", 400, "ai_failed"]])("falls back to rules when the AI is %s", async (_n, status, notice) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("GEMINI_API_KEY", "test"); vi.stubGlobal("fetch", async () => new Response("", { status }));
    expect(await (await send({ text })).json()).toMatchObject({ engine: "rules", notice });
  });
  test("falls back when the AI replies with nonsense or times out", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("GEMINI_API_KEY", "test"); vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "hello" }] } }] })));
    expect(await (await send({ text })).json()).toMatchObject({ notice: "ai_failed" });
    vi.stubGlobal("fetch", async () => { throw new DOMException("", "TimeoutError"); });
    expect(await (await send({ text })).json()).toMatchObject({ notice: "ai_timeout" });
  });
  test("tries the second model when the first is too slow", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("GEMINI_API_KEY", "test");
    const call = vi.fn(async (_url: string) => { if (call.mock.calls.length === 1) throw new DOMException("", "TimeoutError"); return reply([]); });
    vi.stubGlobal("fetch", call);
    expect(await (await send({ text })).json()).toMatchObject({ engine: "ai+rules" });
    expect(call.mock.calls[0][0]).not.toBe(call.mock.calls[1][0]);
  });
  test("limits repeated use", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    for (let i = 0; i < 12; i++) await send({ text }, "same");
    expect((await send({ text }, "same")).status).toBe(429);
  });
});
