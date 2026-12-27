import { getAgentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/chat/api";
import { getVisitorDetail } from "@/lib/chat/agent-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id") || "";
    if (!id) return fail("Missing visitor id.", 400);
    const detail = await getVisitorDetail(id);
    if (!detail) return fail("Visitor not found.", 404);
    return ok({ detail });
  } catch (err) {
    console.error("[chat/agent/visitor]", err);
    return fail("Unable to load the visitor profile.", 500);
  }
}
