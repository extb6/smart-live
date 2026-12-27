import { getAgentUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { sendAgentMessage } from "@/lib/chat/agent-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const conversationId = Number(body.conversationId || 0);
    const text = String(body.text || "").trim();
    if (!conversationId) return fail("Missing conversation.", 400);
    if (!text) return fail("Write a message first.", 400);
    const result = await sendAgentMessage(user, {
      conversationId,
      text,
      internalNote: body.internalNote === true,
      clientId: typeof body.clientId === "string" ? body.clientId : "",
    });
    if (!result.ok) return fail(result.error || "Unable to send message.", result.code || 400, { detail: result.detail });
    return ok({ message: result.message, detail: result.detail });
  } catch (err) {
    console.error("[chat/agent/send]", err);
    return fail("Unable to send the message right now.", 500);
  }
}
