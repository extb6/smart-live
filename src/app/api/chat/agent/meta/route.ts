import { getAgentUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { updateConversationMeta } from "@/lib/chat/agent-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const conversationId = Number(body.conversationId || 0);
    if (!conversationId) return fail("Missing conversation.", 400);
    const result = await updateConversationMeta(user, conversationId, {
      priority: typeof body.priority === "string" ? body.priority : undefined,
      tags: Array.isArray(body.tags) ? body.tags.map(String) : undefined,
    });
    if (!result.ok) return fail(result.error || "Unable to update chat.", result.code || 400);
    return ok({ detail: result.detail });
  } catch {
    return fail("Unable to update the conversation right now.", 500);
  }
}
