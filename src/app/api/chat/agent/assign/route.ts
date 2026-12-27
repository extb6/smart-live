import { getAgentUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { assignConversation } from "@/lib/chat/agent-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  if (user.role !== "admin") return fail("Only administrators can reassign conversations.", 403);
  try {
    const body = await readJson(req);
    const conversationId = Number(body.conversationId || 0);
    const targetAgentId = body.targetAgentId === null || body.targetAgentId === undefined || body.targetAgentId === "" ? null : Number(body.targetAgentId);
    if (!conversationId) return fail("Missing conversation.", 400);
    if (targetAgentId !== null && !Number.isFinite(targetAgentId)) return fail("Invalid agent.", 400);
    const result = await assignConversation(user, conversationId, targetAgentId);
    if (!result.ok) return fail(result.error || "Unable to reassign.", result.code || 400);
    return ok({ detail: result.detail });
  } catch (err) {
    console.error("[chat/agent/assign]", err);
    return fail("Unable to reassign the conversation right now.", 500);
  }
}
