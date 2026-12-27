import { getAgentUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const endpoint = String(body.endpoint || "");
    if (endpoint) await sql("DELETE FROM chat_push_subscriptions WHERE user_id = $1 AND endpoint = $2", [user.id, endpoint.slice(0, 1000)]);
    return ok({});
  } catch {
    return fail("Unable to remove this device.", 500);
  }
}
