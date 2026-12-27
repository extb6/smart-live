import { generateVAPIDKeys, sendNotification } from "web-push";
import { sql } from "../db";
import { getChatSettings, setChatSettingRaw } from "./settings";

export type ChatEventType =
  | "new_visitor"
  | "visitor_returned"
  | "visitor_navigation"
  | "new_message"
  | "handoff_requested"
  | "conversation_claimed"
  | "conversation_reassigned"
  | "conversation_released"
  | "conversation_closed"
  | "conversation_reopened"
  | "agent_presence"
  | "agent_created"
  | "agent_updated"
  | "agent_suspended"
  | "agent_deleted"
  | "profile_updated"
  | "language_changed"
  | "note_added";

export type ChatEventRow = {
  id: number;
  type: ChatEventType;
  conversation_id: number | null;
  visitor_id: string | null;
  actor_type: string;
  actor_id: number | null;
  payload: Record<string, unknown>;
  created_at: string;
};

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  icon?: string;
  badge?: string;
  requireInteraction?: boolean;
  data?: Record<string, unknown>;
};

type EmitInput = {
  type: ChatEventType;
  conversationId?: number | null;
  visitorId?: string | null;
  actorType?: "visitor" | "agent" | "admin" | "ai" | "system";
  actorId?: number | null;
  payload?: Record<string, unknown>;
  push?: PushPayload | null;
  targetUserIds?: number[];
};

const EVENT_PREF: Partial<Record<ChatEventType, string>> = {
  new_visitor: "new_visitor",
  visitor_returned: "visitor_returned",
  new_message: "new_message",
  handoff_requested: "handoff",
  visitor_navigation: "navigation",
};

export async function emitChatEvent(input: EmitInput): Promise<number> {
  let eventId = 0;
  try {
    const res = await sql<{ id: string }>(
      `INSERT INTO chat_events (type, conversation_id, visitor_id, actor_type, actor_id, payload)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb) RETURNING id`,
      [
        input.type,
        input.conversationId ?? null,
        input.visitorId ?? null,
        input.actorType ?? "system",
        input.actorId ?? null,
        JSON.stringify(input.payload ?? {}),
      ],
    );
    eventId = Number(res.rows[0]?.id ?? 0);
  } catch {
    return 0;
  }

  if (input.push) {
    try {
      const settings = await getChatSettings();
      if (settings.pushEnabled) {
        // Collapse rapid navigation pushes per visitor, but still record the event.
        let skipPush = false;
        if (input.type === "visitor_navigation" && input.visitorId) {
          const recent = await sql<{ id: string }>(
            `SELECT id FROM chat_events
             WHERE type = 'visitor_navigation' AND visitor_id = $1 AND id <> $2
               AND created_at > NOW() - INTERVAL '18 seconds'
             ORDER BY id DESC LIMIT 1`,
            [input.visitorId, eventId],
          );
          skipPush = Boolean(recent.rows[0]);
        }
        if (!skipPush) {
          const payload: PushPayload = {
            icon: "/brand/recoverly-favicon.png",
            badge: "/brand/recoverly-favicon.png",
            ...input.push,
            data: {
              url: input.push.url || "/agent",
              type: input.type,
              conversationId: input.conversationId ?? null,
              visitorId: input.visitorId ?? null,
              ...(input.push.data ?? {}),
            },
          };
          await sendPushToUsers(input.targetUserIds ?? null, payload, {
            eventType: input.type,
            excludeUserId: input.actorType === "agent" || input.actorType === "admin" ? input.actorId ?? null : null,
          });
        }
      }
    } catch {
      /* push delivery is best-effort and never blocks chat */
    }
  }
  return eventId;
}

/** Resolve every active agent + admin (used when an event should reach the whole support team). */
export async function getSupportUserIds(): Promise<number[]> {
  try {
    const res = await sql<{ id: number }>(
      "SELECT id FROM users WHERE role IN ('agent','admin') AND status = 'active' ORDER BY id",
    );
    return res.rows.map((r) => r.id);
  } catch {
    return [];
  }
}

export async function getVapidKeys(): Promise<{ publicKey: string; privateKey: string } | null> {
  try {
    const settings = await getChatSettings();
    if (settings.vapidPublic && settings.vapidPrivate) {
      return { publicKey: settings.vapidPublic, privateKey: settings.vapidPrivate };
    }
    const generated = generateVAPIDKeys();
    // Re-read to reduce the chance of overwriting a concurrent generation.
    const latest = await getChatSettings();
    if (latest.vapidPublic && latest.vapidPrivate) {
      return { publicKey: latest.vapidPublic, privateKey: latest.vapidPrivate };
    }
    await setChatSettingRaw("live_chat_vapid_public", generated.publicKey);
    await setChatSettingRaw("live_chat_vapid_private", generated.privateKey);
    return generated;
  } catch {
    return null;
  }
}

async function sendOne(
  sub: { endpoint: string; p256dh: string; auth: string },
  payload: PushPayload,
): Promise<{ ok: boolean; status?: number }> {
  const keys = await getVapidKeys();
  if (!keys) return { ok: false };
  try {
    const result = await Promise.race([
      sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify(payload),
        {
          vapidDetails: {
            subject: process.env.VAPID_SUBJECT || "mailto:support@recoverly.live",
            publicKey: keys.publicKey,
            privateKey: keys.privateKey,
          },
          TTL: 60 * 60 * 24,
          urgency: "high",
        },
      ),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("push timeout")), 5000)),
    ]);
    return { ok: true, status: (result as { statusCode?: number } | undefined)?.statusCode };
  } catch (err) {
    const status = (err as { statusCode?: number } | null)?.statusCode;
    return { ok: false, status };
  }
}

/** Send a web-push notification to specific users (or all active agents/admins when userIds is null). */
export async function sendPushToUsers(
  userIds: number[] | null,
  payload: PushPayload,
  opts: { eventType?: ChatEventType; excludeUserId?: number | null } = {},
): Promise<number> {
  try {
    const ids = userIds && userIds.length ? userIds : await getSupportUserIds();
    const targets = ids.filter((id) => id !== opts.excludeUserId);
    if (!targets.length) return 0;
    const prefKey = opts.eventType ? EVENT_PREF[opts.eventType] : undefined;
    const res = await sql<{ id: number; endpoint: string; p256dh: string; auth: string; prefs: Record<string, boolean> | null }>(
      `SELECT s.id, s.endpoint, s.p256dh, s.auth, s.prefs
       FROM chat_push_subscriptions s
       JOIN users u ON u.id = s.user_id
       WHERE s.user_id = ANY($1::int[]) AND u.status = 'active'`,
      [targets],
    );
    const eligible = res.rows.filter((row) => {
      if (!prefKey) return true;
      const prefs = row.prefs || {};
      return prefs[prefKey] !== false;
    });
    if (!eligible.length) return 0;
    let sent = 0;
    await Promise.all(
      eligible.map(async (row) => {
        const result = await sendOne(row, payload);
        if (result.ok) {
          sent += 1;
          await sql("UPDATE chat_push_subscriptions SET last_used_at = NOW(), failure_count = 0 WHERE id = $1", [row.id]).catch(() => {});
        } else if (result.status === 404 || result.status === 410) {
          await sql("DELETE FROM chat_push_subscriptions WHERE id = $1", [row.id]).catch(() => {});
        } else {
          await sql("UPDATE chat_push_subscriptions SET failure_count = failure_count + 1 WHERE id = $1", [row.id]).catch(() => {});
        }
      }),
    );
    return sent;
  } catch {
    return 0;
  }
}

export async function logAgentActivity(
  agentId: number | null,
  action: string,
  conversationId?: number | null,
  detail = "",
): Promise<void> {
  try {
    await sql(
      "INSERT INTO chat_agent_activity (agent_id, conversation_id, action, detail) VALUES ($1,$2,$3,$4)",
      [agentId, conversationId ?? null, action.slice(0, 60), detail.slice(0, 500)],
    );
  } catch {
    /* best-effort audit log */
  }
}

/**
 * Mark visitors and visits as offline when their heartbeat is stale.
 * Called before agent inbox queries so "online", "left at" and durations stay accurate.
 */
export async function sweepStaleVisitors(offlineSeconds = 35): Promise<void> {
  try {
    const stale = await sql<{ id: string; last_seen_at: string; current_visit_id: string }>(
      `UPDATE chat_visitors
       SET is_online = FALSE,
           is_typing = FALSE,
           left_at = COALESCE(left_at, last_seen_at),
           updated_at = NOW()
       WHERE is_online = TRUE
         AND last_seen_at < NOW() - ($1::int * INTERVAL '1 second')
       RETURNING id, last_seen_at, current_visit_id`,
      [offlineSeconds],
    );
    for (const row of stale.rows) {
      const lastSeen = row.last_seen_at;
      await sql(
        `UPDATE chat_visits
         SET ended_at = COALESCE(ended_at, $2::timestamptz),
             last_seen_at = GREATEST(last_seen_at, $2::timestamptz),
             duration_seconds = GREATEST(0, EXTRACT(EPOCH FROM ($2::timestamptz - started_at))::int)
         WHERE visitor_id = $1 AND ended_at IS NULL`,
        [row.id, lastSeen],
      ).catch(() => {});
      await sql(
        `UPDATE chat_visitor_pages
         SET left_at = COALESCE(left_at, $2::timestamptz),
             duration_seconds = GREATEST(0, EXTRACT(EPOCH FROM ($2::timestamptz - entered_at))::int)
         WHERE visitor_id = $1 AND left_at IS NULL`,
        [row.id, lastSeen],
      ).catch(() => {});
    }
    await sql(
      `UPDATE chat_agent_presence
       SET status = 'offline', updated_at = NOW()
       WHERE status <> 'offline' AND last_seen_at < NOW() - INTERVAL '75 seconds'`,
    ).catch(() => {});
  } catch {
    /* ignore sweep failures */
  }
}
