import { getAgentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/chat/api";
import { sql } from "@/lib/db";
import { sweepStaleVisitors } from "@/lib/chat/events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Lightweight summary used by the installed agent app's background sync. */
export async function GET() {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    await sweepStaleVisitors();
    const isAdmin = user.role === "admin";
    const [res, lastEvent] = await Promise.all([
      sql<{ unread: string; waiting: string; online: string; assigned: string }>(
        `SELECT
          (SELECT COALESCE(SUM(unread_agent_count),0)::text FROM chat_conversations WHERE status <> 'closed' AND (assigned_agent_id = $1 OR assigned_agent_id IS NULL)) AS unread,
          (SELECT COUNT(*)::text FROM chat_conversations WHERE status = 'waiting') AS waiting,
          (SELECT COUNT(*)::text FROM chat_visitors WHERE is_online = TRUE) AS online,
          (SELECT COUNT(*)::text FROM chat_conversations WHERE status = 'assigned' AND ($2 OR assigned_agent_id = $1)) AS assigned`,
        [user.id, isAdmin],
      ),
      sql<{ id: string; type: string; payload: Record<string, unknown>; conversation_id: number | null; actor_id: number | null }>(
        "SELECT id, type, payload, conversation_id, actor_id FROM chat_events ORDER BY id DESC LIMIT 1",
      ),
    ]);
    const s = res.rows[0];
    return ok({
      unread: Number(s?.unread ?? 0),
      waiting: Number(s?.waiting ?? 0),
      onlineVisitors: Number(s?.online ?? 0),
      assigned: Number(s?.assigned ?? 0),
      meId: user.id,
      role: user.role,
      latestEvent: lastEvent.rows[0] || null,
      serverTime: new Date().toISOString(),
    });
  } catch {
    return fail("Unable to load pulse.", 500);
  }
}
