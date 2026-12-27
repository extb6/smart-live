import { getAgentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/chat/api";
import { getConversationDetail } from "@/lib/chat/agent-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const url = new URL(req.url);
    const id = Number(url.searchParams.get("id") || 0);
    if (!id) return fail("Missing conversation id.", 400);
    const markRead = url.searchParams.get("markRead") !== "0";
    const detail = await getConversationDetail(user, id, { markRead });
    if (!detail) return fail("Conversation not found.", 404);
    return ok({ detail });
  } catch (err) {
    console.error("[chat/agent/conversation]", err);
    return fail("Unable to load the conversation.", 500);
  }
}
