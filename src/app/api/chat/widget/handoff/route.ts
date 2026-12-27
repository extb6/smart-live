import { allowRate, fail, ok, readJson } from "@/lib/chat/api";
import { requestVisitorHandoff } from "@/lib/chat/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const visitorId = String(body.visitorId || "");
    if (!visitorId) return fail("Session expired.", 400);
    if (!allowRate(`handoff:${visitorId}`, 6, 60_000)) return fail("Please wait a moment before requesting again.", 429);
    const data = await requestVisitorHandoff({
      visitorId,
      conversationPublicId: typeof body.conversationId === "string" ? body.conversationId : undefined,
      reason: typeof body.reason === "string" ? body.reason : "visitor_requested",
    });
    if (!data.ok) return fail(data.error || "Unable to connect you right now.", 400);
    return ok(data);
  } catch (err) {
    console.error("[chat/handoff]", err);
    return fail("Unable to connect you right now. Please try again.", 500);
  }
}
