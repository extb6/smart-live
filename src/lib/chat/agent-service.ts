import { sql } from "../db";
import type { User } from "../types";
import { emitChatEvent, logAgentActivity, sendPushToUsers, sweepStaleVisitors, type ChatEventRow } from "./events";
import { getChatSettings, type ChatSettings } from "./settings";
import {
  addSystemMessage,
  agentMessageView,
  getActiveConversation,
  getConversation,
  getMessages,
  getVisitor,
  visitorLabel,
  type AgentConversationView,
  type AgentMessageView,
  type ConversationRow,
  type MessageRow,
  type VisitorRow,
} from "./service";
import { asString, getClientIp, newId } from "./utils";
import { normalizeChatLanguage, translateForVisitor } from "./translate";
import { getSiteById } from "./sites";

type ConvJoinRow = ConversationRow & {
  visitor_name: string;
  visitor_email: string;
  visitor_online: boolean;
  visitor_typing: boolean;
  visitor_current_page: string;
  visitor_current_page_title: string;
  visitor_device_type: string;
  visitor_browser: string;
  visitor_os: string;
  visitor_country: string;
  visitor_city: string;
  visitor_language: string;
  visitor_last_seen_at: string;
  visitor_user_id: number | null;
  site_name: string | null;
  site_domain: string | null;
  assigned_agent_name: string | null;
};

function toConversationView(r: ConvJoinRow): AgentConversationView {
  return {
    id: Number(r.id),
    publicId: r.public_id,
    status: r.status,
    assignedAgentId: r.assigned_agent_id,
    assignedAgentName: r.assigned_agent_name || "",
    assignedAt: r.assigned_at,
    language: r.language,
    priority: r.priority,
    aiEnabled: r.ai_enabled,
    handoffRequestedAt: r.handoff_requested_at,
    handoffReason: r.handoff_reason,
    lastMessageAt: r.last_message_at,
    lastMessagePreview: r.last_message_preview,
    lastSenderType: r.last_sender_type,
    unreadAgentCount: Number(r.unread_agent_count || 0),
    unreadVisitorCount: Number(r.unread_visitor_count || 0),
    tags: r.tags || [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    closedAt: r.closed_at,
    visitor: {
      id: r.visitor_id,
      name: r.visitor_name || "",
      email: r.visitor_email || "",
      online: Boolean(r.visitor_online),
      currentPage: r.visitor_current_page || "/",
      currentPageTitle: r.visitor_current_page_title || "",
      deviceType: r.visitor_device_type || "desktop",
      browser: r.visitor_browser || "",
      os: r.visitor_os || "",
      country: r.visitor_country || "",
      city: r.visitor_city || "",
      language: r.visitor_language || "en",
      isTyping: Boolean(r.visitor_typing),
      lastSeenAt: r.visitor_last_seen_at,
      userId: r.visitor_user_id,
      siteName: r.site_name || "",
      siteDomain: r.site_domain || "",
    },
  };
}

const CONV_JOIN_SELECT = `
  c.id, c.public_id, c.visitor_id, c.status, c.assigned_agent_id, c.assigned_at, c.language, c.subject,
  c.priority, c.ai_enabled, c.handoff_requested_at, c.handoff_reason, c.last_message_at, c.last_message_preview,
  c.last_sender_type, c.unread_agent_count, c.unread_visitor_count, c.tags, c.closed_at, c.created_at, c.updated_at,
  v.name AS visitor_name, v.email AS visitor_email, v.is_online AS visitor_online,
  (v.is_typing AND v.typing_until IS NOT NULL AND v.typing_until > NOW()) AS visitor_typing,
  v.current_page AS visitor_current_page, v.current_page_title AS visitor_current_page_title,
  v.device_type AS visitor_device_type, v.browser AS visitor_browser, v.os AS visitor_os,
  v.country AS visitor_country, v.city AS visitor_city, v.language AS visitor_language,
  v.last_seen_at AS visitor_last_seen_at, v.user_id AS visitor_user_id,
  s.name AS site_name, s.domain AS site_domain,
  a.name AS assigned_agent_name
`;

export type SyncInput = {
  sinceEventId?: number;
  view?: string;
  activeConversationId?: number | null;
  status?: string;
  headers: Headers;
};

export type AgentSummary = {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  status: string;
  avatarUrl: string;
  presence: "online" | "away" | "offline";
  presenceLastSeen: string | null;
  currentView: string;
  activeConversationId: number | null;
  activeChats: number;
  resolvedToday: number;
  messagesToday: number;
  lastActivity: string | null;
};

export type ActivityItem = {
  id: number;
  agentId: number | null;
  agentName: string;
  conversationId: number | null;
  action: string;
  detail: string;
  createdAt: string;
};

export type SyncResult = {
  me: { id: number; name: string; username: string; email: string; role: string; avatarUrl: string };
  conversations: AgentConversationView[];
  visitors: ReturnType<typeof mapVisitor>[];
  events: ChatEventRow[];
  recentEvents: ChatEventRow[];
  stats: {
    onlineVisitors: number;
    waiting: number;
    aiActive: number;
    assigned: number;
    mineActive: number;
    unassigned: number;
    unreadForMe: number;
    resolvedToday: number;
    newVisitorsToday: number;
    messagesToday: number;
    onlineAgents: number;
  };
  agents: AgentSummary[];
  activity: ActivityItem[];
  settings: {
    aiName: string;
    showTypingVisitor: boolean;
    showTypingAgent: boolean;
    showAiTyping: boolean;
    handoffEnabled: boolean;
    soundEnabled: boolean;
    pushEnabled: boolean;
    accent: string;
    accent2: string;
    widgetName: string;
  };
  serverTime: string;
};

function mapVisitor(r: {
  id: string; user_id: number | null; name: string; email: string; ip: string; country: string; region: string; city: string;
  latitude: number | null; longitude: number | null; timezone: string; device_type: string; browser: string; os: string;
  user_agent: string; language: string; referrer: string; landing_page: string; current_page: string; current_page_title: string;
  is_online: boolean; is_typing: boolean; typing_until: string | null; first_seen_at: string; last_seen_at: string;
  last_active_at: string; returned_at: string | null; left_at: string | null; visit_count: number; total_active_seconds: number;
  current_visit_id: string; conversation_id: number | null; conversation_status: string | null; conversation_public_id: string | null;
  conversation_assigned: number | null;
}) {
  return {
    id: r.id,
    userId: r.user_id,
    label: visitorLabel(r as unknown as VisitorRow),
    name: r.name,
    email: r.email,
    online: Boolean(r.is_online),
    typing: Boolean(r.is_typing && r.typing_until && new Date(r.typing_until).getTime() > Date.now()),
    page: r.current_page,
    pageTitle: r.current_page_title,
    deviceType: r.device_type,
    browser: r.browser,
    os: r.os,
    country: r.country,
    region: r.region,
    city: r.city,
    language: r.language,
    lastSeenAt: r.last_seen_at,
    firstSeenAt: r.first_seen_at,
    leftAt: r.left_at,
    returnedAt: r.returned_at,
    visitCount: r.visit_count,
    totalActiveSeconds: r.total_active_seconds,
    currentVisitId: r.current_visit_id,
    conversationId: r.conversation_id ? Number(r.conversation_id) : null,
    conversationPublicId: r.conversation_public_id,
    conversationStatus: r.conversation_status,
    assignedAgentId: r.conversation_assigned,
  };
}

export async function syncAgent(agent: User, input: SyncInput): Promise<SyncResult> {
  await sweepStaleVisitors();
  const settings = await getChatSettings();
  const ip = getClientIp(input.headers);
  const ua = (input.headers.get("user-agent") || "").slice(0, 400);
  const view = asString(input.view, 60);
  const requestedStatus = input.status === "away" || input.status === "offline" || input.status === "online" ? input.status : "";
  await sql(
    `INSERT INTO chat_agent_presence (user_id, status, current_view, active_conversation_id, last_seen_at, ip, user_agent, updated_at)
     VALUES ($1, COALESCE(NULLIF($2,''),'online'), $3, $4, NOW(), $5, $6, NOW())
     ON CONFLICT (user_id) DO UPDATE SET
       status = CASE WHEN $2 = '' THEN CASE WHEN chat_agent_presence.status = 'offline' THEN 'online' ELSE chat_agent_presence.status END ELSE $2 END,
       current_view = $3,
       active_conversation_id = $4,
       last_seen_at = NOW(),
       ip = COALESCE(NULLIF($5,''), chat_agent_presence.ip),
       user_agent = COALESCE(NULLIF($6,''), chat_agent_presence.user_agent),
       updated_at = NOW()`,
    [agent.id, requestedStatus, view, input.activeConversationId ?? null, ip, ua],
  ).catch(() => {});

  const isAdmin = agent.role === "admin";

  const [convRes, visitorRes, eventRes, recentRes, statsRes, agentRes, activityRes] = await Promise.all([
    sql<ConvJoinRow>(
      `SELECT ${CONV_JOIN_SELECT}
       FROM chat_conversations c
       JOIN chat_visitors v ON v.id = c.visitor_id
       LEFT JOIN chat_sites s ON s.id = v.site_id
       LEFT JOIN users a ON a.id = c.assigned_agent_id
       WHERE (c.status <> 'closed' OR c.updated_at > NOW() - INTERVAL '48 hours')
       ORDER BY CASE c.status WHEN 'waiting' THEN 0 WHEN 'assigned' THEN 1 ELSE 2 END,
                COALESCE(c.last_message_at, c.created_at) DESC
       LIMIT 160`,
    ),
    sql<Parameters<typeof mapVisitor>[0]>(
      `SELECT v.id, v.user_id, v.name, v.email, v.ip, v.country, v.region, v.city, v.latitude, v.longitude, v.timezone,
              v.device_type, v.browser, v.os, v.user_agent, v.language, v.referrer, v.landing_page, v.current_page,
              v.current_page_title, v.is_online, v.is_typing, v.typing_until, v.first_seen_at, v.last_seen_at,
              v.last_active_at, v.returned_at, v.left_at, v.visit_count, v.total_active_seconds, v.current_visit_id,
              c.id AS conversation_id, c.status AS conversation_status, c.public_id AS conversation_public_id,
              c.assigned_agent_id AS conversation_assigned
       FROM chat_visitors v
       LEFT JOIN LATERAL (
         SELECT id, status, public_id, assigned_agent_id FROM chat_conversations
         WHERE visitor_id = v.id ORDER BY (status <> 'closed') DESC, updated_at DESC LIMIT 1
       ) c ON TRUE
       WHERE v.is_online = TRUE OR v.last_seen_at > NOW() - INTERVAL '24 hours'
       ORDER BY v.is_online DESC, v.last_seen_at DESC
       LIMIT 120`,
    ),
    sql<ChatEventRow>(
      `SELECT id, type, conversation_id, visitor_id, actor_type, actor_id, payload, created_at
       FROM chat_events WHERE id > $1 ORDER BY id ASC LIMIT 100`,
      [Math.max(0, Number(input.sinceEventId) || 0)],
    ),
    sql<ChatEventRow>(
      `SELECT id, type, conversation_id, visitor_id, actor_type, actor_id, payload, created_at
       FROM chat_events ORDER BY id DESC LIMIT 30`,
    ),
    sql<{
      online_visitors: string; waiting: string; ai_active: string; assigned: string; mine_active: string;
      unassigned: string; unread_for_me: string; resolved_today: string; new_today: string; messages_today: string;
    }>(
      `SELECT
        (SELECT COUNT(*)::text FROM chat_visitors WHERE is_online = TRUE) AS online_visitors,
        (SELECT COUNT(*)::text FROM chat_conversations WHERE status = 'waiting') AS waiting,
        (SELECT COUNT(*)::text FROM chat_conversations WHERE status = 'ai') AS ai_active,
        (SELECT COUNT(*)::text FROM chat_conversations WHERE status = 'assigned') AS assigned,
        (SELECT COUNT(*)::text FROM chat_conversations WHERE status = 'assigned' AND assigned_agent_id = $1) AS mine_active,
        (SELECT COUNT(*)::text FROM chat_conversations WHERE status <> 'closed' AND assigned_agent_id IS NULL) AS unassigned,
        (SELECT COALESCE(SUM(unread_agent_count),0)::text FROM chat_conversations WHERE status <> 'closed' AND (assigned_agent_id = $1 OR assigned_agent_id IS NULL)) AS unread_for_me,
        (SELECT COUNT(*)::text FROM chat_conversations WHERE status = 'closed' AND closed_at::date = CURRENT_DATE AND ($2 OR assigned_agent_id = $1)) AS resolved_today,
        (SELECT COUNT(*)::text FROM chat_visitors WHERE created_at::date = CURRENT_DATE) AS new_today,
        (SELECT COUNT(*)::text FROM chat_messages WHERE sender_id = $1 AND sender_type = 'agent' AND created_at::date = CURRENT_DATE) AS messages_today`,
      [agent.id, isAdmin],
    ),
    isAdmin
      ? sql<{
          id: number; name: string; username: string; email: string; role: string; status: string; avatar_url: string;
          presence_status: string | null; presence_last_seen: string | null; current_view: string | null;
          active_conversation_id: number | null; active_chats: string; resolved_today: string; messages_today: string;
          last_activity: string | null;
        }>(
          `SELECT u.id, u.name, u.username, u.email, u.role, u.status, u.avatar_url,
                  p.status AS presence_status, p.last_seen_at AS presence_last_seen, p.current_view, p.active_conversation_id,
                  (SELECT COUNT(*)::text FROM chat_conversations c WHERE c.assigned_agent_id = u.id AND c.status = 'assigned') AS active_chats,
                  (SELECT COUNT(*)::text FROM chat_conversations c WHERE c.assigned_agent_id = u.id AND c.status = 'closed' AND c.closed_at::date = CURRENT_DATE) AS resolved_today,
                  (SELECT COUNT(*)::text FROM chat_messages m WHERE m.sender_id = u.id AND m.sender_type = 'agent' AND m.created_at::date = CURRENT_DATE) AS messages_today,
                  (SELECT MAX(created_at) FROM chat_agent_activity a WHERE a.agent_id = u.id) AS last_activity
           FROM users u LEFT JOIN chat_agent_presence p ON p.user_id = u.id
           WHERE u.role IN ('agent','admin')
           ORDER BY (u.role = 'admin') DESC, u.created_at ASC`,
        )
      : Promise.resolve({ rows: [] as never[] }),
    sql<{ id: number; agent_id: number | null; agent_name: string | null; conversation_id: number | null; action: string; detail: string; created_at: string }>(
      `SELECT a.id, a.agent_id, u.name AS agent_name, a.conversation_id, a.action, a.detail, a.created_at
       FROM chat_agent_activity a LEFT JOIN users u ON u.id = a.agent_id
       ORDER BY a.id DESC LIMIT 30`,
    ).catch(() => ({ rows: [] as never[] })),
  ]);

  const now = Date.now();
  const agents: AgentSummary[] = agentRes.rows.map((r) => {
    const lastSeen = r.presence_last_seen ? new Date(r.presence_last_seen).getTime() : 0;
    const stale = !lastSeen || now - lastSeen > 75_000;
    const presence: AgentSummary["presence"] = r.status === "suspended" ? "offline" : stale ? "offline" : r.presence_status === "away" ? "away" : r.presence_status === "offline" ? "offline" : "online";
    return {
      id: r.id,
      name: r.name,
      username: r.username,
      email: r.email,
      role: r.role,
      status: r.status,
      avatarUrl: r.avatar_url || "",
      presence,
      presenceLastSeen: r.presence_last_seen,
      currentView: r.current_view || "",
      activeConversationId: r.active_conversation_id,
      activeChats: Number(r.active_chats || 0),
      resolvedToday: Number(r.resolved_today || 0),
      messagesToday: Number(r.messages_today || 0),
      lastActivity: r.last_activity,
    };
  });
  const s = statsRes.rows[0];
  return {
    me: { id: agent.id, name: agent.name, username: agent.username, email: agent.email, role: agent.role, avatarUrl: agent.avatar_url || "" },
    conversations: convRes.rows.map(toConversationView),
    visitors: visitorRes.rows.map(mapVisitor),
    events: eventRes.rows.map((e) => ({ ...e, id: Number(e.id), payload: e.payload || {} })),
    recentEvents: recentRes.rows.reverse().map((e) => ({ ...e, id: Number(e.id), payload: e.payload || {} })),
    stats: {
      onlineVisitors: Number(s?.online_visitors ?? 0),
      waiting: Number(s?.waiting ?? 0),
      aiActive: Number(s?.ai_active ?? 0),
      assigned: Number(s?.assigned ?? 0),
      mineActive: Number(s?.mine_active ?? 0),
      unassigned: Number(s?.unassigned ?? 0),
      unreadForMe: Number(s?.unread_for_me ?? 0),
      resolvedToday: Number(s?.resolved_today ?? 0),
      newVisitorsToday: Number(s?.new_today ?? 0),
      messagesToday: Number(s?.messages_today ?? 0),
      onlineAgents: agents.filter((a) => a.role === "agent" && a.presence !== "offline" && a.status === "active").length,
    },
    agents,
    activity: activityRes.rows.map((a) => ({
      id: Number(a.id),
      agentId: a.agent_id,
      agentName: a.agent_name || "System",
      conversationId: a.conversation_id,
      action: a.action,
      detail: a.detail,
      createdAt: a.created_at,
    })),
    settings: {
      aiName: settings.aiName,
      showTypingVisitor: settings.showTypingVisitor,
      showTypingAgent: settings.showTypingAgent,
      showAiTyping: settings.showAiTyping,
      handoffEnabled: settings.handoffEnabled,
      soundEnabled: settings.soundEnabled,
      pushEnabled: settings.pushEnabled,
      accent: settings.accent,
      accent2: settings.accent2,
      widgetName: settings.widgetName,
    },
    serverTime: new Date().toISOString(),
  };
}

export type VisitorPageView = {
  id: number;
  visitId: string;
  path: string;
  title: string;
  enteredAt: string;
  leftAt: string | null;
  durationSeconds: number;
  seq: number;
};

export type VisitView = {
  id: string;
  startedAt: string;
  lastSeenAt: string;
  endedAt: string | null;
  exitPage: string;
  durationSeconds: number;
  pagesCount: number;
  referrer: string;
  ip: string;
  deviceType: string;
  browser: string;
  os: string;
};

export type ConversationDetail = {
  conversation: AgentConversationView & { subject: string; handoffReason: string };
  visitor: {
    id: string;
    userId: number | null;
    name: string;
    email: string;
    ip: string;
    country: string;
    region: string;
    city: string;
    latitude: number | null;
    longitude: number | null;
    timezone: string;
    deviceType: string;
    browser: string;
    os: string;
    userAgent: string;
    language: string;
    referrer: string;
    landingPage: string;
    currentPage: string;
    currentPageTitle: string;
    isOnline: boolean;
    isTyping: boolean;
    firstSeenAt: string;
    lastSeenAt: string;
    lastActiveAt: string;
    returnedAt: string | null;
    leftAt: string | null;
    visitCount: number;
    totalActiveSeconds: number;
    currentVisitId: string;
    currentPageEnteredAt: string | null;
    siteName: string;
    siteDomain: string;
  };
  messages: AgentMessageView[];
  pages: VisitorPageView[];
  visits: VisitView[];
  permissions: { canReply: boolean; canClaim: boolean; canRelease: boolean; canClose: boolean; isAdmin: boolean };
  agentTyping: boolean;
  visitorTyping: boolean;
  settings: { aiName: string; showTypingVisitor: boolean; showTypingAgent: boolean; aiEnabled: boolean };
  serverTime: string;
};

export async function getConversationDetail(agent: User, conversationId: number, opts: { markRead?: boolean } = {}): Promise<ConversationDetail | null> {
  const settings = await getChatSettings();
  const convRes = await sql<ConvJoinRow>(
    `SELECT ${CONV_JOIN_SELECT}
     FROM chat_conversations c JOIN chat_visitors v ON v.id = c.visitor_id
     LEFT JOIN chat_sites s ON s.id = v.site_id
     LEFT JOIN users a ON a.id = c.assigned_agent_id
     WHERE c.id = $1`,
    [conversationId],
  );
  const row = convRes.rows[0];
  if (!row) return null;
  const visitor = await getVisitor(row.visitor_id);
  if (!visitor) return null;
  const isAdmin = agent.role === "admin";
  const canReply = isAdmin || !row.assigned_agent_id || row.assigned_agent_id === agent.id;
  const canClaim = isAdmin || !row.assigned_agent_id || row.assigned_agent_id === agent.id;

  if (opts.markRead !== false) {
    await sql("UPDATE chat_messages SET delivered_at = COALESCE(delivered_at, NOW()), read_at = COALESCE(read_at, NOW()) WHERE conversation_id = $1 AND sender_type = 'visitor' AND read_at IS NULL", [conversationId]).catch(() => {});
    if (Number(row.unread_agent_count || 0) > 0) {
      await sql("UPDATE chat_conversations SET unread_agent_count = 0 WHERE id = $1", [conversationId]).catch(() => {});
      row.unread_agent_count = 0;
    }
  }

  const [msgRes, pageRes, visitRes] = await Promise.all([
    sql<MessageRow>("SELECT * FROM (SELECT * FROM chat_messages WHERE conversation_id = $1 ORDER BY id DESC LIMIT 300) t ORDER BY id ASC", [conversationId]),
    sql<{ id: string; visit_id: string; path: string; title: string; entered_at: string; left_at: string | null; duration_seconds: number; seq: number }>(
      `SELECT id, visit_id, path, title, entered_at, left_at, duration_seconds, seq
       FROM chat_visitor_pages WHERE visitor_id = $1 ORDER BY entered_at DESC, id DESC LIMIT 100`,
      [visitor.id],
    ),
    sql<{ id: string; started_at: string; last_seen_at: string; ended_at: string | null; exit_page: string; duration_seconds: number; pages_count: number; referrer: string; ip: string; device_type: string; browser: string; os: string }>(
      `SELECT id, started_at, last_seen_at, ended_at, exit_page, duration_seconds, pages_count, referrer, ip, device_type, browser, os
       FROM chat_visits WHERE visitor_id = $1 ORDER BY started_at DESC LIMIT 20`,
      [visitor.id],
    ),
  ]);

  const typingFresh = (until: string | null) => Boolean(until && new Date(until).getTime() > Date.now());
  const visitorTyping = settings.showTypingVisitor && Boolean(visitor.is_typing && typingFresh(visitor.typing_until));
  const agentTypingRes = await sql<{ agent_typing_until: string | null }>("SELECT agent_typing_until FROM chat_conversations WHERE id = $1", [conversationId]).catch(() => ({ rows: [] as { agent_typing_until: string | null }[] }));
  const agentTyping = settings.showTypingAgent && typingFresh(agentTypingRes.rows[0]?.agent_typing_until || null);

  const pages: VisitorPageView[] = pageRes.rows.map((p) => ({
    id: Number(p.id),
    visitId: p.visit_id,
    path: p.path,
    title: p.title,
    enteredAt: p.entered_at,
    leftAt: p.left_at,
    durationSeconds: Number(p.duration_seconds || 0),
    seq: p.seq,
  }));
  const visits: VisitView[] = visitRes.rows.map((v) => ({
    id: v.id,
    startedAt: v.started_at,
    lastSeenAt: v.last_seen_at,
    endedAt: v.ended_at,
    exitPage: v.exit_page,
    durationSeconds: Number(v.duration_seconds || 0),
    pagesCount: Number(v.pages_count || 0),
    referrer: v.referrer,
    ip: v.ip,
    deviceType: v.device_type,
    browser: v.browser,
    os: v.os,
  }));

  const base = toConversationView(row);
  // Recompute typing flags respecting admin toggles.
  base.visitor.isTyping = visitorTyping;

  return {
    conversation: { ...base, subject: row.subject || "", handoffReason: row.handoff_reason || "" },
    visitor: {
      id: visitor.id,
      userId: visitor.user_id,
      name: visitor.name,
      email: visitor.email,
      ip: visitor.ip,
      country: visitor.country,
      region: visitor.region,
      city: visitor.city,
      latitude: visitor.latitude,
      longitude: visitor.longitude,
      timezone: visitor.timezone,
      deviceType: visitor.device_type,
      browser: visitor.browser,
      os: visitor.os,
      userAgent: visitor.user_agent,
      language: visitor.language,
      referrer: visitor.referrer,
      landingPage: visitor.landing_page,
      currentPage: visitor.current_page,
      currentPageTitle: visitor.current_page_title,
      isOnline: visitor.is_online,
      isTyping: visitorTyping,
      firstSeenAt: visitor.first_seen_at,
      lastSeenAt: visitor.last_seen_at,
      lastActiveAt: visitor.last_active_at,
      returnedAt: visitor.returned_at,
      leftAt: visitor.left_at,
      visitCount: visitor.visit_count,
      totalActiveSeconds: Number(visitor.total_active_seconds || 0),
      currentVisitId: visitor.current_visit_id,
      currentPageEnteredAt: pages.find((p) => !p.leftAt)?.enteredAt || null,
      siteName: row.site_name || "",
      siteDomain: row.site_domain || "",
    },
    messages: msgRes.rows.map(agentMessageView),
    pages,
    visits,
    permissions: {
      canReply,
      canClaim,
      canRelease: isAdmin || row.assigned_agent_id === agent.id,
      canClose: isAdmin || row.assigned_agent_id === agent.id,
      isAdmin,
    },
    agentTyping,
    visitorTyping,
    settings: { aiName: settings.aiName, showTypingVisitor: settings.showTypingVisitor, showTypingAgent: settings.showTypingAgent, aiEnabled: settings.aiEnabled },
    serverTime: new Date().toISOString(),
  };
}

export type VisitorDetail = {
  visitor: ConversationDetail["visitor"];
  pages: VisitorPageView[];
  visits: VisitView[];
  conversations: { id: number; publicId: string; status: string; assignedAgentId: number | null; assignedAgentName: string; createdAt: string; updatedAt: string; lastMessagePreview: string }[];
  currentConversationId: number | null;
  serverTime: string;
};

export async function getVisitorDetail(visitorId: string): Promise<VisitorDetail | null> {
  const visitor = await getVisitor(visitorId);
  if (!visitor) return null;
  const settings = await getChatSettings();
  const [pageRes, visitRes, convRes] = await Promise.all([
    sql<{ id: string; visit_id: string; path: string; title: string; entered_at: string; left_at: string | null; duration_seconds: number; seq: number }>(
      "SELECT id, visit_id, path, title, entered_at, left_at, duration_seconds, seq FROM chat_visitor_pages WHERE visitor_id = $1 ORDER BY entered_at DESC, id DESC LIMIT 150",
      [visitorId],
    ),
    sql<{ id: string; started_at: string; last_seen_at: string; ended_at: string | null; exit_page: string; duration_seconds: number; pages_count: number; referrer: string; ip: string; device_type: string; browser: string; os: string }>(
      "SELECT id, started_at, last_seen_at, ended_at, exit_page, duration_seconds, pages_count, referrer, ip, device_type, browser, os FROM chat_visits WHERE visitor_id = $1 ORDER BY started_at DESC LIMIT 25",
      [visitorId],
    ),
    sql<{ id: number; public_id: string; status: string; assigned_agent_id: number | null; assigned_agent_name: string | null; created_at: string; updated_at: string; last_message_preview: string }>(
      `SELECT c.id, c.public_id, c.status, c.assigned_agent_id, u.name AS assigned_agent_name, c.created_at, c.updated_at, c.last_message_preview
       FROM chat_conversations c LEFT JOIN users u ON u.id = c.assigned_agent_id
       WHERE c.visitor_id = $1 ORDER BY (c.status <> 'closed') DESC, c.updated_at DESC LIMIT 20`,
      [visitorId],
    ),
  ]);
  const pages: VisitorPageView[] = pageRes.rows.map((p) => ({
    id: Number(p.id),
    visitId: p.visit_id,
    path: p.path,
    title: p.title,
    enteredAt: p.entered_at,
    leftAt: p.left_at,
    durationSeconds: Number(p.duration_seconds || 0),
    seq: p.seq,
  }));
  const visits: VisitView[] = visitRes.rows.map((v) => ({
    id: v.id,
    startedAt: v.started_at,
    lastSeenAt: v.last_seen_at,
    endedAt: v.ended_at,
    exitPage: v.exit_page,
    durationSeconds: Number(v.duration_seconds || 0),
    pagesCount: Number(v.pages_count || 0),
    referrer: v.referrer,
    ip: v.ip,
    deviceType: v.device_type,
    browser: v.browser,
    os: v.os,
  }));
  const active = convRes.rows.find((c) => c.status !== "closed") || convRes.rows[0];
  const typingFresh = Boolean(visitor.is_typing && visitor.typing_until && new Date(visitor.typing_until).getTime() > Date.now());
  const site = visitor.site_id ? await getSiteById(visitor.site_id).catch(() => null) : null;
  return {
    visitor: {
      id: visitor.id,
      userId: visitor.user_id,
      name: visitor.name,
      email: visitor.email,
      ip: visitor.ip,
      country: visitor.country,
      region: visitor.region,
      city: visitor.city,
      latitude: visitor.latitude,
      longitude: visitor.longitude,
      timezone: visitor.timezone,
      deviceType: visitor.device_type,
      browser: visitor.browser,
      os: visitor.os,
      userAgent: visitor.user_agent,
      language: visitor.language,
      referrer: visitor.referrer,
      landingPage: visitor.landing_page,
      currentPage: visitor.current_page,
      currentPageTitle: visitor.current_page_title,
      isOnline: visitor.is_online,
      isTyping: settings.showTypingVisitor && typingFresh,
      firstSeenAt: visitor.first_seen_at,
      lastSeenAt: visitor.last_seen_at,
      lastActiveAt: visitor.last_active_at,
      returnedAt: visitor.returned_at,
      leftAt: visitor.left_at,
      visitCount: visitor.visit_count,
      totalActiveSeconds: Number(visitor.total_active_seconds || 0),
      currentVisitId: visitor.current_visit_id,
      currentPageEnteredAt: pages.find((p) => !p.leftAt)?.enteredAt || null,
      siteName: site?.name || "",
      siteDomain: site?.domain || "",
    },
    pages,
    visits,
    conversations: convRes.rows.map((c) => ({
      id: Number(c.id),
      publicId: c.public_id,
      status: c.status,
      assignedAgentId: c.assigned_agent_id,
      assignedAgentName: c.assigned_agent_name || "",
      createdAt: c.created_at,
      updatedAt: c.updated_at,
      lastMessagePreview: c.last_message_preview || "",
    })),
    currentConversationId: active ? Number(active.id) : null,
    serverTime: new Date().toISOString(),
  };
}

export type AgentActionResult = { ok: boolean; error?: string; code?: number; detail?: ConversationDetail | null; message?: AgentMessageView };

async function agentLabel(id: number | null): Promise<string> {
  if (!id) return "another agent";
  const res = await sql<{ name: string }>("SELECT name FROM users WHERE id = $1", [id]);
  return res.rows[0]?.name || "another agent";
}

export async function claimConversation(agent: User, conversationId: number): Promise<AgentActionResult> {
  const settings = await getChatSettings();
  const conv = await getConversation(conversationId);
  if (!conv) return { ok: false, error: "Conversation not found.", code: 404 };
  const isAdmin = agent.role === "admin";
  if (conv.assigned_agent_id === agent.id && conv.status === "assigned") {
    return { ok: true, detail: await getConversationDetail(agent, conversationId) };
  }
  if (conv.assigned_agent_id && conv.assigned_agent_id !== agent.id && !isAdmin) {
    return { ok: false, error: `This conversation is already handled by ${await agentLabel(conv.assigned_agent_id)}. Ask an admin to reassign it if needed.`, code: 409 };
  }
  const previous = conv.assigned_agent_id && conv.assigned_agent_id !== agent.id ? conv.assigned_agent_id : null;
  const visitor = await getVisitor(conv.visitor_id);
  await sql(
    `UPDATE chat_conversations SET assigned_agent_id = $2, assigned_at = NOW(), status = 'assigned',
       closed_at = NULL, agent_typing_until = NULL, updated_at = NOW() WHERE id = $1`,
    [conversationId, agent.id],
  );
  const first = (agent.name || "Alex").split(" ")[0];
  const english = `You're now connected with ${first} from Recoverly Support. I can see our conversation so far — how can I help you today?`;
  await addSystemMessage(conversationId, english, settings, { event: previous ? "takeover" : "claimed", agentName: agent.name });
  await logAgentActivity(agent.id, previous ? "took_over" : "claimed", conversationId, previous ? `Took over from ${await agentLabel(previous)}` : `Claimed chat with ${visitor ? visitorLabel(visitor) : "visitor"}`);
  const type = previous ? "conversation_reassigned" : "conversation_claimed";
  await emitChatEvent({
    type,
    conversationId,
    visitorId: conv.visitor_id,
    actorType: isAdmin ? "admin" : "agent",
    actorId: agent.id,
    payload: { agentId: agent.id, agentName: agent.name, previousAgentId: previous, label: visitor ? visitorLabel(visitor) : "Visitor" },
  });
  if (previous) {
    await sendPushToUsers([previous], {
      title: "Conversation reassigned",
      body: `${agent.name} took over the chat with ${visitor ? visitorLabel(visitor) : "a visitor"}.`,
      url: "/agent",
      tag: `reassign-${conversationId}`,
    });
  }
  return { ok: true, detail: await getConversationDetail(agent, conversationId) };
}

/** Admin-only: assign a conversation to a specific agent (or back to the AI queue with targetAgentId=null). */
export async function assignConversation(admin: User, conversationId: number, targetAgentId: number | null): Promise<AgentActionResult> {
  if (admin.role !== "admin") return { ok: false, error: "Only administrators can reassign conversations.", code: 403 };
  const settings = await getChatSettings();
  const conv = await getConversation(conversationId);
  if (!conv) return { ok: false, error: "Conversation not found.", code: 404 };
  if (targetAgentId === null) {
    await sql("UPDATE chat_conversations SET assigned_agent_id = NULL, assigned_at = NULL, status = 'ai', handoff_requested_at = NULL, handoff_reason = '', agent_typing_until = NULL, updated_at = NOW() WHERE id = $1", [conversationId]);
    await addSystemMessage(conversationId, `You're back with our AI assistant, ${settings.aiName}. I'm here if you need anything else.`, settings, { event: "released_to_ai" });
    await logAgentActivity(admin.id, "released_to_ai", conversationId, "Returned conversation to AI");
    await emitChatEvent({ type: "conversation_released", conversationId, visitorId: conv.visitor_id, actorType: "admin", actorId: admin.id, payload: { mode: "ai" } });
    return { ok: true, detail: await getConversationDetail(admin, conversationId) };
  }
  const targetRes = await sql<{ id: number; name: string; role: string; status: string }>("SELECT id, name, role, status FROM users WHERE id = $1", [targetAgentId]);
  const target = targetRes.rows[0];
  if (!target || !["agent", "admin"].includes(target.role)) return { ok: false, error: "Agent not found.", code: 404 };
  if (target.status !== "active") return { ok: false, error: "That account is suspended.", code: 400 };
  const previous = conv.assigned_agent_id;
  await sql("UPDATE chat_conversations SET assigned_agent_id = $2, assigned_at = NOW(), status = 'assigned', closed_at = NULL, agent_typing_until = NULL, updated_at = NOW() WHERE id = $1", [conversationId, target.id]);
  const first = target.name.split(" ")[0];
  await addSystemMessage(conversationId, `You're now connected with ${first} from Recoverly Support. I can see our conversation so far — how can I help you today?`, settings, { event: "assigned", agentName: target.name });
  await logAgentActivity(admin.id, "assigned", conversationId, `Assigned conversation to ${target.name}`);
  await emitChatEvent({
    type: previous && previous !== target.id ? "conversation_reassigned" : "conversation_claimed",
    conversationId,
    visitorId: conv.visitor_id,
    actorType: "admin",
    actorId: admin.id,
    payload: { agentId: target.id, agentName: target.name, previousAgentId: previous, assignedBy: admin.name },
  });
  if (target.id !== admin.id) {
    await sendPushToUsers([target.id], {
      title: "A chat was assigned to you",
      body: `${admin.name} assigned a visitor conversation to you. Tap to open it.`,
      url: `/agent?chat=${conversationId}`,
      tag: `assign-${conversationId}`,
    });
  }
  if (previous && previous !== target.id && previous !== admin.id) {
    await sendPushToUsers([previous], {
      title: "Conversation reassigned",
      body: `${admin.name} reassigned one of your chats to ${target.name}.`,
      url: "/agent",
      tag: `reassign-${conversationId}`,
    });
  }
  return { ok: true, detail: await getConversationDetail(admin, conversationId) };
}

export async function releaseConversation(agent: User, conversationId: number, mode: "ai" | "waiting" = "ai"): Promise<AgentActionResult> {
  const settings = await getChatSettings();
  const conv = await getConversation(conversationId);
  if (!conv) return { ok: false, error: "Conversation not found.", code: 404 };
  if (agent.role !== "admin" && conv.assigned_agent_id !== agent.id) return { ok: false, error: "You can only release conversations assigned to you.", code: 403 };
  if (mode === "waiting") {
    await sql(
      `UPDATE chat_conversations SET assigned_agent_id = NULL, assigned_at = NULL, status = 'waiting',
         handoff_requested_at = COALESCE(handoff_requested_at, NOW()), handoff_reason = COALESCE(NULLIF(handoff_reason,''), 'agent_released'),
         agent_typing_until = NULL, updated_at = NOW() WHERE id = $1`,
      [conversationId],
    );
    await logAgentActivity(agent.id, "released", conversationId, "Returned conversation to the waiting queue");
    await emitChatEvent({
      type: "handoff_requested",
      conversationId,
      visitorId: conv.visitor_id,
      actorType: "agent",
      actorId: agent.id,
      payload: { label: "Visitor", reason: "agent_released", previousAgentId: agent.id },
      push: { title: "Chat waiting for an agent", body: "A colleague returned a conversation to the queue. Tap to pick it up.", url: `/agent?chat=${conversationId}`, tag: `handoff-${conversationId}` },
    });
  } else {
    await sql(
      `UPDATE chat_conversations SET assigned_agent_id = NULL, assigned_at = NULL, status = 'ai', handoff_requested_at = NULL,
         handoff_reason = '', ai_enabled = TRUE, agent_typing_until = NULL, updated_at = NOW() WHERE id = $1`,
      [conversationId],
    );
    await addSystemMessage(conversationId, `You're back with our AI assistant, ${settings.aiName}. I'm here if you need anything else.`, settings, { event: "released_to_ai" });
    await logAgentActivity(agent.id, "released_to_ai", conversationId, "Returned conversation to AI");
    await emitChatEvent({ type: "conversation_released", conversationId, visitorId: conv.visitor_id, actorType: agent.role === "admin" ? "admin" : "agent", actorId: agent.id, payload: { mode: "ai" } });
  }
  return { ok: true, detail: await getConversationDetail(agent, conversationId) };
}

export async function closeConversation(agent: User, conversationId: number): Promise<AgentActionResult> {
  const settings = await getChatSettings();
  const conv = await getConversation(conversationId);
  if (!conv) return { ok: false, error: "Conversation not found.", code: 404 };
  if (agent.role !== "admin" && conv.assigned_agent_id !== agent.id) return { ok: false, error: "Only the assigned agent or an admin can close this conversation.", code: 403 };
  await sql(
    `UPDATE chat_conversations SET status = 'closed', closed_at = NOW(), closed_by = $2, agent_typing_until = NULL, unread_agent_count = 0, updated_at = NOW() WHERE id = $1`,
    [conversationId, agent.id],
  );
  await addSystemMessage(conversationId, "This conversation has been marked as resolved. If you need anything else, just send a message and we'll be happy to help. Thank you for choosing Recoverly!", settings, { event: "closed" });
  await sql("UPDATE chat_conversations SET unread_agent_count = 0 WHERE id = $1", [conversationId]);
  await logAgentActivity(agent.id, "closed", conversationId, "Marked conversation as resolved");
  await emitChatEvent({ type: "conversation_closed", conversationId, visitorId: conv.visitor_id, actorType: agent.role === "admin" ? "admin" : "agent", actorId: agent.id, payload: { agentName: agent.name } });
  return { ok: true, detail: await getConversationDetail(agent, conversationId) };
}

export async function reopenConversation(agent: User, conversationId: number): Promise<AgentActionResult> {
  const settings = await getChatSettings();
  const conv = await getConversation(conversationId);
  if (!conv) return { ok: false, error: "Conversation not found.", code: 404 };
  if (agent.role !== "admin" && conv.assigned_agent_id !== agent.id) return { ok: false, error: "Only the assigned agent or an admin can reopen this conversation.", code: 403 };
  await sql("UPDATE chat_conversations SET status = 'assigned', closed_at = NULL, closed_by = NULL, updated_at = NOW() WHERE id = $1", [conversationId]);
  await logAgentActivity(agent.id, "reopened", conversationId, "Reopened conversation");
  await emitChatEvent({ type: "conversation_reopened", conversationId, visitorId: conv.visitor_id, actorType: agent.role === "admin" ? "admin" : "agent", actorId: agent.id, payload: { agentName: agent.name } });
  void settings;
  return { ok: true, detail: await getConversationDetail(agent, conversationId) };
}

export async function sendAgentMessage(
  agent: User,
  input: { conversationId: number; text: string; internalNote?: boolean; clientId?: string },
): Promise<AgentActionResult> {
  const settings = await getChatSettings();
  const text = asString(input.text, 4000);
  if (!text) return { ok: false, error: "Write a message first.", code: 400 };
  let conv = await getConversation(input.conversationId);
  if (!conv) return { ok: false, error: "Conversation not found.", code: 404 };
  const isAdmin = agent.role === "admin";

  // Internal notes never reach the visitor and don't require ownership.
  if (input.internalNote) {
    const res = await sql<MessageRow>(
      `INSERT INTO chat_messages (public_id, conversation_id, sender_type, sender_id, sender_name, content, english_text, visitor_text, language, kind, client_id, meta)
       VALUES ($1,$2,'note',$3,$4,$5,$5,$5,$6,'note',$7,$8::jsonb) RETURNING *`,
      [newId(), conv.id, agent.id, agent.name, text, conv.language || "en", asString(input.clientId, 80), JSON.stringify({ note: true })],
    );
    await logAgentActivity(agent.id, "note", conv.id, text.slice(0, 160));
    await emitChatEvent({ type: "note_added", conversationId: conv.id, visitorId: conv.visitor_id, actorType: isAdmin ? "admin" : "agent", actorId: agent.id, payload: { agentName: agent.name } });
    return { ok: true, message: agentMessageView(res.rows[0]), detail: await getConversationDetail(agent, conv.id, { markRead: false }) };
  }

  if (conv.assigned_agent_id && conv.assigned_agent_id !== agent.id && !isAdmin) {
    return { ok: false, error: `This conversation is handled by ${await agentLabel(conv.assigned_agent_id)}. Ask an admin to reassign it to you.`, code: 409 };
  }

  // Auto-claim if unassigned, or reopen if closed.
  if (!conv.assigned_agent_id || conv.status === "closed") {
    await sql(
      `UPDATE chat_conversations SET assigned_agent_id = $2, assigned_at = COALESCE(assigned_at, NOW()), status = 'assigned',
         closed_at = NULL, closed_by = NULL, updated_at = NOW() WHERE id = $1`,
      [conv.id, agent.id],
    );
    if (!conv.assigned_agent_id) {
      await logAgentActivity(agent.id, "claimed", conv.id, "Auto-claimed while replying");
      await emitChatEvent({
        type: "conversation_claimed",
        conversationId: conv.id,
        visitorId: conv.visitor_id,
        actorType: isAdmin ? "admin" : "agent",
        actorId: agent.id,
        payload: { agentId: agent.id, agentName: agent.name },
      });
    }
    conv = (await getConversation(conv.id))!;
  }

  const visitor = await getVisitor(conv.visitor_id);
  const lang = normalizeChatLanguage(visitor?.language || conv.language || "en");
  const tr = await translateForVisitor(text, lang);
  const res = await sql<MessageRow>(
    `INSERT INTO chat_messages
       (public_id, conversation_id, sender_type, sender_id, sender_name, content, english_text, visitor_text,
        language, translated, translation_error, kind, client_id, meta)
     VALUES ($1,$2,'agent',$3,$4,$5,$5,$6,$7,$8,$9,'text',$10,'{}'::jsonb) RETURNING *`,
    [newId(), conv.id, agent.id, agent.name, text, tr.text, lang, tr.translated, tr.error, asString(input.clientId, 80)],
  );
  const msg = res.rows[0];
  await sql(
    `UPDATE chat_conversations SET last_message_at = $2, last_message_preview = $3, last_sender_type = 'agent',
       unread_visitor_count = unread_visitor_count + 1, agent_typing_until = NULL, updated_at = NOW() WHERE id = $1`,
    [conv.id, msg.created_at, text.slice(0, 240)],
  );
  await logAgentActivity(agent.id, "message", conv.id, `Replied to ${visitor ? visitorLabel(visitor) : "visitor"}`);
  await emitChatEvent({
    type: "new_message",
    conversationId: conv.id,
    visitorId: conv.visitor_id,
    actorType: isAdmin ? "admin" : "agent",
    actorId: agent.id,
    payload: { from: "agent", agentName: agent.name, preview: text.slice(0, 160), label: visitor ? visitorLabel(visitor) : "Visitor" },
  });
  return { ok: true, message: agentMessageView(msg), detail: await getConversationDetail(agent, conv.id, { markRead: false }) };
}

export async function setAgentTyping(agent: User, conversationId: number, typing: boolean): Promise<{ ok: boolean }> {
  const conv = await getConversation(conversationId);
  if (!conv) return { ok: false };
  if (agent.role !== "admin" && conv.assigned_agent_id !== agent.id) return { ok: false };
  if (typing) {
    await sql("UPDATE chat_conversations SET agent_typing_until = NOW() + INTERVAL '7 seconds', agent_typing_id = $2 WHERE id = $1", [conversationId, agent.id]);
  } else {
    await sql("UPDATE chat_conversations SET agent_typing_until = NULL, agent_typing_id = NULL WHERE id = $1 AND agent_typing_id = $2", [conversationId, agent.id]);
  }
  return { ok: true };
}

export async function updateConversationMeta(
  agent: User,
  conversationId: number,
  input: { priority?: string; tags?: string[] },
): Promise<AgentActionResult> {
  const conv = await getConversation(conversationId);
  if (!conv) return { ok: false, error: "Conversation not found.", code: 404 };
  const priority = input.priority === "high" || input.priority === "low" || input.priority === "normal" ? input.priority : conv.priority;
  let tags = conv.tags || [];
  if (Array.isArray(input.tags)) {
    tags = Array.from(new Set(input.tags.map((t) => String(t).trim().slice(0, 24)).filter(Boolean))).slice(0, 8);
  }
  await sql("UPDATE chat_conversations SET priority = $2, tags = $3, updated_at = NOW() WHERE id = $1", [conversationId, priority, tags]);
  await logAgentActivity(agent.id, "updated_chat", conversationId, `Priority ${priority}${tags.length ? ` · tags ${tags.join(", ")}` : ""}`);
  return { ok: true, detail: await getConversationDetail(agent, conversationId, { markRead: false }) };
}
