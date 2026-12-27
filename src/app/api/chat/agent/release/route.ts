import { getAgentUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { releaseConversation } from "@/lib/chat/agent-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const conversationId = Number(body.conversationId || 0);
    const mode = body.mode === "waiting" ? "waiting" : "ai";
    if (!conversationId) return fail("Missing conversation.", 400);
    const result = await releaseConversation(user, conversationId, mode);
    if (!result.ok) return fail(result.error || "Unable to release this chat.", result.code || 400);
    return ok({ detail: result.detail });
  } catch (err) {
    console.error("[chat/agent/release]", err);
    return fail("Unable to release the conversation right now.", 500);
  }
}
