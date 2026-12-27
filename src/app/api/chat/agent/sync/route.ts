import { getAgentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/chat/api";
import { syncAgent } from "@/lib/chat/agent-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const url = new URL(req.url);
    const data = await syncAgent(user, {
      sinceEventId: Number(url.searchParams.get("since") || 0),
      view: url.searchParams.get("view") || "",
      activeConversationId: Number(url.searchParams.get("chat") || 0) || null,
      status: url.searchParams.get("status") || "",
      headers: req.headers,
    });
    return ok(data);
  } catch (err) {
    console.error("[chat/agent/sync]", err);
    return fail("Unable to sync chat data.", 500);
  }
}
