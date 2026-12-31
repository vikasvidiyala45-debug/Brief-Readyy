export const dynamic = "force-dynamic";
/** Open /api/health after deploying. It says whether the key is set, and never shows the key. */
export function GET() {
  return Response.json({ ok: true, aiKeySet: Boolean(process.env.GEMINI_API_KEY?.trim()) }, { headers: { "Cache-Control": "no-store" } });
}
