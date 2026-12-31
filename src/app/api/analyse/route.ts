import { z } from "zod";
import { askAi } from "@/lib/engine/ai";
import { allow } from "@/lib/engine/rate-limit";
import { buildReview } from "@/lib/engine/review";
import { MAX_LENGTH, MIN_LENGTH } from "@/lib/types";

export const maxDuration = 30;
const Body = z.object({ text: z.string().max(MAX_LENGTH).refine((t) => t.trim().length >= MIN_LENGTH) });
const fail = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const who = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!allow(who)) return fail("That was a lot of checks in one minute. Please wait a moment and try again.", 429);
  if (Number(req.headers.get("content-length") ?? 0) > 40_000) return fail(`Please keep the message under ${MAX_LENGTH} characters.`, 413);
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return fail(`Please paste a message between ${MIN_LENGTH} and ${MAX_LENGTH} characters.`, 400);
  const ai = await askAi(body.data.text);
  return Response.json(buildReview(body.data.text, ai.ok ? ai.suggestions : null, ai.ok ? undefined : ai.notice), { headers: { "Cache-Control": "no-store" } });
}
