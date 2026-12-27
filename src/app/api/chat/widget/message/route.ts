import { allowRate, fail, ok, readJson } from "@/lib/chat/api";
import { sendVisitorMessage } from "@/lib/chat/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const visitorId = String(body.visitorId || "");
    const conversationPublicId = String(body.conversationId || "");
    const text = String(body.text || "").trim();
    if (!visitorId || !conversationPublicId) return fail("Your chat session has expired. Please refresh the page.", 400);
    if (!text) return fail("Please type a message.", 400);
    if (text.length > 4000) return fail("That message is too long. Please keep it under 4,000 characters.", 400);
    if (!allowRate(`msg:${visitorId}`, 24, 60_000)) return fail("You're sending messages very quickly. Please wait a moment and try again.", 429);
    const data = await sendVisitorMessage({
      visitorId,
      conversationPublicId,
      text,
      clientId: typeof body.clientId === "string" ? body.clientId : "",
      language: typeof body.language === "string" ? body.language : undefined,
    });
    if (!data.ok) return fail(data.error || "Unable to send message.", 400);
    return ok(data);
  } catch (err) {
    console.error("[chat/message]", err);
    return fail("Unable to send your message right now. Please try again.", 500);
  }
}
