import { fail, ok, readJson } from "@/lib/chat/api";
import { changeConversationLanguage } from "@/lib/chat/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const visitorId = String(body.visitorId || "");
    if (!visitorId) return fail("Session expired.", 400);
    const data = await changeConversationLanguage({
      visitorId,
      conversationPublicId: typeof body.conversationId === "string" ? body.conversationId : undefined,
      language: String(body.language || "en"),
    });
    if (!data.ok) return fail(data.error || "Unable to change language.", 400);
    return ok(data);
  } catch (err) {
    console.error("[chat/language]", err);
    return fail("Unable to change language right now.", 500);
  }
}
