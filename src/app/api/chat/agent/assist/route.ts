import { getAgentUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { getConversationDetail } from "@/lib/chat/agent-service";
import { getAccountSnapshot, describeAccount } from "@/lib/chat/account";
import { getChatSettings } from "@/lib/chat/settings";
import { runAgentAssist } from "@/lib/chat/assist";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const conversationId = Number(body.conversationId || 0);
    const mode = ["suggest", "rewrite", "generate", "clarify", "translate"].includes(String(body.mode)) ? String(body.mode) : "suggest";
    if (!conversationId) return fail("Open a conversation first.", 400);
    const detail = await getConversationDetail(user, conversationId, { markRead: false });
    if (!detail) return fail("Conversation not found.", 404);
    const settings = await getChatSettings();
    const history = detail.messages.map((m) => ({
      sender_type: m.senderType,
      content: m.content,
      english_text: m.englishText,
      kind: m.kind,
    }));
    let accountSummary = "";
    if (detail.visitor.userId) {
      const snap = await getAccountSnapshot(detail.visitor.userId);
      if (snap) accountSummary = `Signed-in customer snapshot: ${describeAccount(snap, "overview")}`;
    }
    const result = await runAgentAssist({
      mode: mode as "suggest" | "rewrite" | "generate" | "clarify" | "translate",
      draft: typeof body.draft === "string" ? body.draft.slice(0, 4000) : "",
      instruction: typeof body.instruction === "string" ? body.instruction.slice(0, 1000) : "",
      history,
      visitor: { name: detail.visitor.name, email: detail.visitor.email, language: detail.visitor.language },
      agentName: user.name,
      settings,
      accountSummary,
    });
    return ok({ result });
  } catch (err) {
    console.error("[chat/agent/assist]", err);
    return fail("AI assist is unavailable right now. Please try again.", 500);
  }
}
