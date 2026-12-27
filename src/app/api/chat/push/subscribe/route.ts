import { getAgentUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_PREFS = { new_visitor: true, visitor_returned: true, new_message: true, handoff: true, navigation: true, sound: true };

export async function POST(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const sub = (body.subscription || {}) as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
    const endpoint = String(sub.endpoint || "");
    const p256dh = String(sub.keys?.p256dh || "");
    const auth = String(sub.keys?.auth || "");
    if (!endpoint || !p256dh || !auth) return fail("Invalid push subscription.", 400);
    const prefs = { ...DEFAULT_PREFS, ...(typeof body.prefs === "object" && body.prefs ? (body.prefs as Record<string, boolean>) : {}) };
    await sql(
      `INSERT INTO chat_push_subscriptions (user_id, endpoint, p256dh, auth, user_agent, prefs)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb)
       ON CONFLICT (endpoint) DO UPDATE SET user_id = EXCLUDED.user_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth,
         user_agent = EXCLUDED.user_agent, prefs = EXCLUDED.prefs, failure_count = 0`,
      [user.id, endpoint.slice(0, 1000), p256dh, auth, (req.headers.get("user-agent") || "").slice(0, 300), JSON.stringify(prefs)],
    );
    return ok({ prefs });
  } catch (err) {
    console.error("[chat/push/subscribe]", err);
    return fail("Unable to save notification settings.", 500);
  }
}

export async function PATCH(req: Request) {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const prefs = { ...DEFAULT_PREFS, ...(typeof body.prefs === "object" && body.prefs ? (body.prefs as Record<string, boolean>) : {}) };
    await sql("UPDATE chat_push_subscriptions SET prefs = $2::jsonb WHERE user_id = $1", [user.id, JSON.stringify(prefs)]);
    return ok({ prefs });
  } catch {
    return fail("Unable to update notification settings.", 500);
  }
}
