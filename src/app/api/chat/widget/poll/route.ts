import { fail, ok, readJson } from "@/lib/chat/api";
import { pollWidget } from "@/lib/chat/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const visitorId = String(body.visitorId || "");
    if (!visitorId) return fail("Missing visitor.", 400);
    const data = await pollWidget({
      visitorId,
      conversationPublicId: typeof body.conversationId === "string" ? body.conversationId : undefined,
      afterId: Number(body.afterId) || 0,
      visitId: typeof body.visitId === "string" ? body.visitId : undefined,
      markRead: body.markRead !== false,
    });
    return ok(data);
  } catch (err) {
    console.error("[chat/poll]", err);
    return fail("Unable to load messages.", 500);
  }
}
