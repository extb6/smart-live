import { sql } from "../db";
import { emitChatEvent, getSupportUserIds, sweepStaleVisitors } from "./events";
import { getChatSettings, toWidgetBoot, type ChatSettings, type ChatWidgetBoot } from "./settings";
import { getActiveSiteByKey, type ChatSiteRow } from "./sites";
import { generateAiReply } from "./ai";
import { getPublicFacts } from "./facts";
import { getAccountSnapshot } from "./account";
import { normalizeChatLanguage, translateBatch, translateForVisitor, translateToEnglish } from "./translate";
import {
  asInt,
  asString,
  cleanPagePath,
  cleanVisitorId,
  getClientIp,
  isEmail,
  newId,
  parseUserAgent,
  resolveGeo,
  safeTitle,
  type GeoInfo,
} from "./utils";

export type VisitorRow = {
  id: string;
  user_id: number | null;
  name: string;
  email: string;
  ip: string;
  country: string;
  region: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  device_type: string;
  browser: string;
  os: string;
  user_agent: string;
  language: string;
  referrer: string;
  landing_page: string;
  current_page: string;
  current_page_title: string;
  is_online: boolean;
  is_typing: boolean;
  typing_until: string | null;
  first_seen_at: string;
  last_seen_at: string;
  last_active_at: string;
  returned_at: string | null;
  left_at: string | null;
  visit_count: number;
  total_active_seconds: number;
  current_visit_id: string;
  site_id: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type ConversationRow = {
  id: number;
  public_id: string;
  visitor_id: string;
  status: string;
  assigned_agent_id: number | null;
  assigned_at: string | null;
  language: string;
  subject: string;
  priority: string;
  ai_enabled: boolean;
  handoff_requested_at: string | null;
  handoff_reason: string;
  last_message_at: string | null;
  last_message_preview: string;
  last_sender_type: string;
  unread_agent_count: number;
  unread_visitor_count: number;
  site_id: number | null;
  tags: string[];
  closed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type MessageRow = {
  id: number;
  public_id: string;
  conversation_id: number;
  sender_type: string;
  sender_id: number | null;
  sender_name: string;
  content: string;
  english_text: string;
  visitor_text: string;
  language: string;
  translated: boolean;
  translation_error: string;
  kind: string;
  client_id: string;
  meta: Record<string, unknown>;
  created_at: string;
  delivered_at: string | null;
  read_at: string | null;
};

export type VisitorMessageView = {
  id: number;
  publicId: string;
  senderType: string;
  senderName: string;
  text: string;
  language: string;
  translated: boolean;
  kind: string;
  clientId: string;
  meta: Record<string, unknown>;
  createdAt: string;
  readAt: string | null;
};

export type AgentMessageView = {
  id: number;
  publicId: string;
  conversationId: number;
  senderType: string;
  senderId: number | null;
  senderName: string;
  content: string;
  englishText: string;
  visitorText: string;
  language: string;
  translated: boolean;
  translationError: string;
  kind: string;
  clientId: string;
  meta: Record<string, unknown>;
  createdAt: string;
  deliveredAt: string | null;
  readAt: string | null;
};

export type AgentConversationView = {
  id: number;
  publicId: string;
  status: string;
  assignedAgentId: number | null;
  assignedAgentName: string;
  assignedAt: string | null;
  language: string;
  priority: string;
  aiEnabled: boolean;
  handoffRequestedAt: string | null;
  handoffReason: string;
  lastMessageAt: string | null;
  lastMessagePreview: string;
  lastSenderType: string;
  unreadAgentCount: number;
  unreadVisitorCount: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  visitor: {
    id: string;
    name: string;
    email: string;
    online: boolean;
    currentPage: string;
    currentPageTitle: string;
    deviceType: string;
    browser: string;
    os: string;
    country: string;
    city: string;
    language: string;
    isTyping: boolean;
    lastSeenAt: string;
    userId: number | null;
    siteName: string;
    siteDomain: string;
  };
};

export function visitorLabel(v: Pick<VisitorRow, "name" | "email" | "id">): string {
  return v.name?.trim() || v.email?.trim() || `Visitor ${v.id.slice(0, 6)}`;
}

export function visitorMessageView(row: MessageRow): VisitorMessageView {
  return {
    id: Number(row.id),
    publicId: row.public_id,
    senderType: row.sender_type,
    senderName: row.sender_name,
    text: row.visitor_text || row.english_text || row.content,
    language: row.language,
    translated: row.translated,
    kind: row.kind,
    clientId: row.client_id,
    meta: row.meta || {},
    createdAt: row.created_at,
    readAt: row.read_at,
  };
}

export function agentMessageView(row: MessageRow): AgentMessageView {
  return {
    id: Number(row.id),
    publicId: row.public_id,
    conversationId: Number(row.conversation_id),
    senderType: row.sender_type,
    senderId: row.sender_id,
    senderName: row.sender_name,
    content: row.content,
    englishText: row.english_text || row.content,
    visitorText: row.visitor_text || row.content,
    language: row.language,
    translated: row.translated,
    translationError: row.translation_error || "",
    kind: row.kind,
    clientId: row.client_id,
    meta: row.meta || {},
    createdAt: row.created_at,
    deliveredAt: row.delivered_at,
    readAt: row.read_at,
  };
}

export async function getVisitor(id: string): Promise<VisitorRow | null> {
  const res = await sql<VisitorRow>("SELECT * FROM chat_visitors WHERE id = $1", [id]);
  return res.rows[0] || null;
}

export async function getConversation(id: number): Promise<ConversationRow | null> {
  const res = await sql<ConversationRow>("SELECT * FROM chat_conversations WHERE id = $1", [id]);
  return res.rows[0] || null;
}

export async function getConversationByPublic(publicId: string): Promise<ConversationRow | null> {
  const res = await sql<ConversationRow>("SELECT * FROM chat_conversations WHERE public_id = $1", [publicId]);
  return res.rows[0] || null;
}

export async function getActiveConversation(visitorId: string): Promise<ConversationRow | null> {
  const res = await sql<ConversationRow>(
    `SELECT * FROM chat_conversations
     WHERE visitor_id = $1 AND status <> 'closed'
     ORDER BY updated_at DESC, id DESC LIMIT 1`,
    [visitorId],
  );
  return res.rows[0] || null;
}

export async function getMessages(conversationId: number, afterId = 0, limit = 150): Promise<MessageRow[]> {
  const res = await sql<MessageRow>(
    `SELECT * FROM chat_messages
     WHERE conversation_id = $1 AND id > $2
     ORDER BY id ASC LIMIT $3`,
    [conversationId, afterId, limit],
  );
  return res.rows;
}

async function insertMessage(input: {
  conversationId: number;
  senderType: "visitor" | "ai" | "agent" | "system" | "note";
  senderId?: number | null;
  senderName: string;
  content: string;
  englishText?: string;
  visitorText?: string;
  language?: string;
  translated?: boolean;
  translationError?: string;
  kind?: string;
  clientId?: string;
  meta?: Record<string, unknown>;
}): Promise<MessageRow> {
  const res = await sql<MessageRow>(
    `INSERT INTO chat_messages
       (public_id, conversation_id, sender_type, sender_id, sender_name, content, english_text, visitor_text,
        language, translated, translation_error, kind, client_id, meta)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb)
     RETURNING *`,
    [
      newId(),
      input.conversationId,
      input.senderType,
      input.senderId ?? null,
      input.senderName.slice(0, 80),
      input.content,
      input.englishText ?? input.content,
      input.visitorText ?? input.content,
      input.language || "en",
      Boolean(input.translated),
      input.translationError || "",
      input.kind || "text",
      input.clientId || "",
      JSON.stringify(input.meta || {}),
    ],
  );
  return res.rows[0];
}

async function updateConversationAfterMessage(
  conversationId: number,
  senderType: string,
  preview: string,
  at: string,
  opts: { unreadAgent?: boolean; unreadVisitor?: boolean; reopen?: boolean } = {},
): Promise<void> {
  await sql(
    `UPDATE chat_conversations SET
       last_message_at = $2,
       last_message_preview = $3,
       last_sender_type = $4,
       unread_agent_count = CASE WHEN $5 THEN unread_agent_count + 1 ELSE unread_agent_count END,
       unread_visitor_count = CASE WHEN $6 THEN unread_visitor_count + 1 ELSE unread_visitor_count END,
       status = CASE WHEN $7 AND status = 'closed' THEN 'ai' ELSE status END,
       closed_at = CASE WHEN $7 AND status = 'closed' THEN NULL ELSE closed_at END,
       updated_at = NOW()
     WHERE id = $1`,
    [conversationId, at, preview.slice(0, 240), senderType, Boolean(opts.unreadAgent), Boolean(opts.unreadVisitor), Boolean(opts.reopen)],
  );
}

async function createConversation(visitorId: string, language: string, siteId: number | null = null): Promise<ConversationRow> {
  const res = await sql<ConversationRow>(
    `INSERT INTO chat_conversations (public_id, visitor_id, status, language, ai_enabled, subject, site_id)
     VALUES ($1,$2,'ai',$3,TRUE,'',$4) RETURNING *`,
    [newId(), visitorId, normalizeChatLanguage(language), siteId],
  );
  return res.rows[0];
}

async function sendWelcomeMessage(conversation: ConversationRow, visitor: VisitorRow, settings: ChatSettings): Promise<MessageRow | null> {
  const existing = await sql<{ count: string }>("SELECT COUNT(*)::text AS count FROM chat_messages WHERE conversation_id = $1", [conversation.id]);
  if (Number(existing.rows[0]?.count ?? 0) > 0) return null;
  const vars = { aiName: settings.aiName, company: settings.companyName, widgetName: settings.widgetName };
  const english = settings.welcomeMessage
    .replace(/\{ai_name\}/g, vars.aiName)
    .replace(/\{company\}/g, vars.company)
    .replace(/\{widget_name\}/g, vars.widgetName);
  const lang = normalizeChatLanguage(visitor.language);
  const tr = await translateForVisitor(english, lang);
  const msg = await insertMessage({
    conversationId: conversation.id,
    senderType: settings.aiEnabled ? "ai" : "system",
    senderName: settings.aiEnabled ? settings.aiName : settings.widgetName,
    content: english,
    englishText: english,
    visitorText: tr.text,
    language: lang,
    translated: tr.translated,
    translationError: tr.error,
    kind: "welcome",
    meta: { quickReplies: settings.quickReplies.map((q) => q.label), welcome: true },
  });
  await sql("UPDATE chat_conversations SET last_message_at = $2, last_message_preview = $3, last_sender_type = $4, updated_at = NOW() WHERE id = $1", [
    conversation.id,
    msg.created_at,
    english.slice(0, 240),
    settings.aiEnabled ? "ai" : "system",
  ]);
  return msg;
}

/** Translate recent AI/agent/system messages into a newly selected language. */
async function retranslateRecent(conversationId: number, language: string, limit = 60): Promise<void> {
  const lang = normalizeChatLanguage(language);
  const res = await sql<MessageRow>(
    `SELECT * FROM chat_messages
     WHERE conversation_id = $1 AND sender_type IN ('ai','agent','system')
     ORDER BY id DESC LIMIT $2`,
    [conversationId, limit],
  );
  const rows = res.rows;
  if (!rows.length) return;
  if (lang === "en") {
    for (const row of rows) {
      const text = row.english_text || row.content;
      if (row.visitor_text !== text || row.language !== "en") {
        await sql("UPDATE chat_messages SET visitor_text = $2, language = 'en', translated = FALSE, translation_error = '' WHERE id = $1", [row.id, text]);
      }
    }
    return;
  }
  const need = rows.filter((r) => r.language !== lang || !r.visitor_text);
  if (!need.length) return;
  const sources = need.map((r) => r.english_text || r.content);
  const translations = await translateBatch(sources, lang, "en");
  for (let i = 0; i < need.length; i += 1) {
    const translated = translations[i] || sources[i];
    const ok = translated.trim() !== sources[i].trim();
    await sql(
      "UPDATE chat_messages SET visitor_text = $2, language = $3, translated = $4, translation_error = $5 WHERE id = $1",
      [need[i].id, translated, lang, ok, ok ? "" : "Translation unavailable"],
    );
  }
}

export type WidgetBootData = {
  config: ChatWidgetBoot;
  visitor: {
    id: string;
    name: string;
    email: string;
    language: string;
    isReturning: boolean;
    userId: number | null;
  };
  conversation: {
    id: number;
    publicId: string;
    status: string;
    language: string;
    assignedAgentName: string;
    aiEnabled: boolean;
    handoffRequested: boolean;
  };
  messages: VisitorMessageView[];
  agentTyping: boolean;
  visitId: string;
  serverTime: string;
};

function widgetConversation(conv: ConversationRow, agentName = "") {
  return {
    id: Number(conv.id),
    publicId: conv.public_id,
    status: conv.status,
    language: conv.language,
    assignedAgentName: agentName,
    aiEnabled: conv.ai_enabled,
    handoffRequested: Boolean(conv.handoff_requested_at),
  };
}

async function assignedAgentName(conv: ConversationRow): Promise<string> {
  if (!conv.assigned_agent_id) return "";
  try {
    const res = await sql<{ name: string }>("SELECT name FROM users WHERE id = $1", [conv.assigned_agent_id]);
    return res.rows[0]?.name || "";
  } catch {
    return "";
  }
}

async function isAgentTyping(conv: ConversationRow, settings: ChatSettings): Promise<boolean> {
  if (!settings.showTypingAgent || !conv.assigned_agent_id) return false;
  try {
    const res = await sql<{ agent_typing_until: string | null }>("SELECT agent_typing_until FROM chat_conversations WHERE id = $1", [conv.id]);
    const until = res.rows[0]?.agent_typing_until;
    return Boolean(until && new Date(until).getTime() > Date.now());
  } catch {
    return false;
  }
}

export type SessionInput = {
  visitorId?: unknown;
  visitId?: unknown;
  siteKey?: unknown;
  page?: unknown;
  title?: unknown;
  referrer?: unknown;
  language?: unknown;
  timezone?: unknown;
  screen?: unknown;
  user?: { id: number; name: string; email: string; role: string } | null;
  headers: Headers;
};

export async function registerVisitorSession(input: SessionInput): Promise<WidgetBootData> {
  const settings = await getChatSettings();
  await sweepStaleVisitors();
  const headers = input.headers;
  const ip = getClientIp(headers);
  const ua = headers.get("user-agent") || "";
  const parsedUa = parseUserAgent(ua);
  const visitorId = cleanVisitorId(input.visitorId);
  const lang = normalizeChatLanguage(asString(input.language, 20) || headers.get("accept-language")?.split(",")[0] || "en");
  const page = cleanPagePath(input.page);
  const title = safeTitle(input.title);
  const referrer = asString(input.referrer, 500);
  const timezone = asString(input.timezone, 80);
  const screen = asString(input.screen, 40);

  // Connected websites pass their public embed key; built-in pages do not.
  const rawSiteKey = asString(input.siteKey, 80).trim();
  let site: ChatSiteRow | null = null;
  if (rawSiteKey) {
    site = await getActiveSiteByKey(rawSiteKey);
    if (!site) throw new Error("SITE_INACTIVE");
  }
  const siteId = site?.id ?? null;

  let visitor = await getVisitor(visitorId);
  const isNew = !visitor;
  let isReturning = false;
  let createdVisit = false;
  let visitId = asString(input.visitId, 80);

  const linkedUser = input.user && input.user.role === "user" ? input.user : null;

  if (!visitor) {
    const geo: GeoInfo = await resolveGeo(headers, ip);
    const newVisitId = visitId && /^[a-zA-Z0-9_-]{8,80}$/.test(visitId) ? visitId : newId();
    visitId = newVisitId;
    const res = await sql<VisitorRow>(
      `INSERT INTO chat_visitors
         (id, user_id, name, email, ip, country, region, city, latitude, longitude, timezone, device_type, browser, os, user_agent,
          language, referrer, landing_page, current_page, current_page_title, is_online, current_visit_id, metadata, site_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,TRUE,$21,$22::jsonb,$23)
       RETURNING *`,
      [
        visitorId,
        linkedUser?.id ?? null,
        linkedUser?.name || "",
        linkedUser?.email || "",
        ip,
        geo.country,
        geo.region,
        geo.city,
        geo.latitude,
        geo.longitude,
        timezone,
        parsedUa.deviceType,
        parsedUa.browser,
        parsedUa.os,
        ua.slice(0, 500),
        lang,
        referrer,
        page,
        page,
        title,
        visitId,
        JSON.stringify({ screen, acceptLanguage: headers.get("accept-language") || "" }),
        siteId,
      ],
    );
    visitor = res.rows[0];
    createdVisit = true;
  } else {
    isReturning = !visitor.is_online;
    // Resolve geo only when the location is still unknown.
    let geo: Partial<GeoInfo> = {};
    if (!visitor.city && !visitor.country) geo = await resolveGeo(headers, ip);
    const existingVisit = visitId
      ? (await sql<{ id: string; ended_at: string | null }>("SELECT id, ended_at FROM chat_visits WHERE id = $1 AND visitor_id = $2", [visitId, visitorId])).rows[0]
      : undefined;
    if (!existingVisit || existingVisit.ended_at) {
      visitId = newId();
      createdVisit = true;
    }
    const res = await sql<VisitorRow>(
      `UPDATE chat_visitors SET
         user_id = COALESCE($2, user_id),
         name = CASE WHEN name = '' THEN $3 ELSE name END,
         email = CASE WHEN email = '' THEN $4 ELSE email END,
         ip = CASE WHEN $5 <> '' THEN $5 ELSE ip END,
         country = CASE WHEN country = '' THEN $6 ELSE country END,
         region = CASE WHEN region = '' THEN $7 ELSE region END,
         city = CASE WHEN city = '' THEN $8 ELSE city END,
         latitude = COALESCE(latitude, $9),
         longitude = COALESCE(longitude, $10),
         timezone = CASE WHEN $11 <> '' THEN $11 ELSE timezone END,
         device_type = $12, browser = $13, os = $14, user_agent = $15,
         language = $16,
         referrer = CASE WHEN referrer = '' THEN $17 ELSE referrer END,
         landing_page = CASE WHEN landing_page = '' OR landing_page = '/' THEN $18 ELSE landing_page END,
         current_page = $18, current_page_title = $19,
         is_online = TRUE,
         returned_at = CASE WHEN is_online THEN returned_at ELSE NOW() END,
         left_at = NULL,
         visit_count = visit_count + CASE WHEN $20 THEN 1 ELSE 0 END,
         current_visit_id = $21,
         site_id = COALESCE(site_id, $23),
         metadata = metadata || $22::jsonb,
         last_seen_at = NOW(), last_active_at = NOW(), updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        visitorId,
        linkedUser?.id ?? null,
        linkedUser?.name || "",
        linkedUser?.email || "",
        ip,
        geo.country || "",
        geo.region || "",
        geo.city || "",
        geo.latitude ?? null,
        geo.longitude ?? null,
        timezone,
        parsedUa.deviceType,
        parsedUa.browser,
        parsedUa.os,
        ua.slice(0, 500),
        lang,
        referrer,
        page,
        title,
        createdVisit,
        visitId,
        JSON.stringify({ screen, acceptLanguage: headers.get("accept-language") || "" }),
        siteId,
      ],
    );
    visitor = res.rows[0];
  }

  // Visit record.
  if (createdVisit) {
    await sql(
      `INSERT INTO chat_visits (id, visitor_id, started_at, last_seen_at, referrer, ip, user_agent, device_type, browser, os)
       VALUES ($1,$2,NOW(),NOW(),$3,$4,$5,$6,$7,$8)`,
      [visitId, visitorId, referrer, ip, ua.slice(0, 500), parsedUa.deviceType, parsedUa.browser, parsedUa.os],
    ).catch(() => {});
    await sql("UPDATE chat_visitors SET current_visit_id = $2 WHERE id = $1", [visitorId, visitId]).catch(() => {});
  } else {
    await sql("UPDATE chat_visits SET last_seen_at = NOW() WHERE id = $1", [visitId]).catch(() => {});
  }

  // Record the landing page view (deduped if the same page is already open).
  await trackPageViewInternal(visitorId, visitId, page, title, settings, referrer, false);

  // Conversation.
  let conv = await getActiveConversation(visitorId);
  let welcome: MessageRow | null = null;
  if (!conv) {
    conv = await createConversation(visitorId, lang, siteId);
    welcome = await sendWelcomeMessage(conv, visitor, settings);
  } else if (conv.language !== lang) {
    await sql("UPDATE chat_conversations SET language = $2 WHERE id = $1", [conv.id, lang]);
    conv = { ...conv, language: lang };
  }
  const messages = await getMessages(conv.id, 0, 150);
  const filtered = messages.filter((m) => m.kind !== "note" && m.sender_type !== "note" && m.kind !== "system_private");

  // Notifications for new / returning visitors.
  const label = visitorLabel(visitor);
  const location = [visitor.city, visitor.country].filter(Boolean).join(", ");
  const supportIds = await getSupportUserIds();
  if (isNew && settings.notifyNewVisitor) {
    await emitChatEvent({
      type: "new_visitor",
      conversationId: conv.id,
      visitorId,
      actorType: "visitor",
      payload: { label, page, title, city: visitor.city, country: visitor.country, deviceType: visitor.device_type, language: lang, location },
      push: {
        title: "New visitor on live chat",
        body: `${label}${location ? ` · ${location}` : ""} is viewing ${page}${title ? ` — ${title}` : ""}`,
        url: `/agent?chat=${conv.id}`,
        tag: `visitor-${visitorId}`,
      },
      targetUserIds: supportIds,
    });
  } else if (isReturning && settings.notifyNewVisitor) {
    await emitChatEvent({
      type: "visitor_returned",
      conversationId: conv.id,
      visitorId,
      actorType: "visitor",
      payload: { label, page, title, city: visitor.city, country: visitor.country, deviceType: visitor.device_type, language: lang, location },
      push: {
        title: "Visitor returned to the chat",
        body: `${label} is back${location ? ` from ${location}` : ""} and viewing ${page}`,
        url: `/agent?chat=${conv.id}`,
        tag: `visitor-${visitorId}`,
      },
      targetUserIds: supportIds,
    });
  }

  return {
    config: toWidgetBoot(settings),
    visitor: {
      id: visitor.id,
      name: visitor.name,
      email: visitor.email,
      language: lang,
      isReturning,
      userId: visitor.user_id,
    },
    conversation: widgetConversation(conv, await assignedAgentName(conv)),
    messages: filtered.map(visitorMessageView),
    agentTyping: await isAgentTyping(conv, settings),
    visitId,
    serverTime: new Date().toISOString(),
  };
}

/** Internal page tracking — closes the previous page, opens the next and emits navigation events. */
async function trackPageViewInternal(
  visitorId: string,
  visitId: string,
  page: string,
  title: string,
  settings: ChatSettings,
  referrer = "",
  emitEvents = true,
): Promise<{ changed: boolean; from: string }> {
  const latestRes = await sql<{ id: number; path: string; title: string; entered_at: string; left_at: string | null; seq: number }>(
    "SELECT id, path, title, entered_at, left_at, seq FROM chat_visitor_pages WHERE visitor_id = $1 ORDER BY id DESC LIMIT 1",
    [visitorId],
  );
  const latest = latestRes.rows[0];
  const now = Date.now();
  if (latest && latest.path === page && !latest.left_at) {
    const age = now - new Date(latest.entered_at).getTime();
    if (age < 5000) {
      if (title && title !== latest.title) await sql("UPDATE chat_visitor_pages SET title = $2 WHERE id = $1", [latest.id, title]);
      await sql("UPDATE chat_visitors SET current_page = $2, current_page_title = $3, last_seen_at = NOW(), last_active_at = NOW() WHERE id = $1", [visitorId, page, title]);
      return { changed: false, from: latest.path };
    }
  }
  const from = latest?.path || "";
  if (latest && !latest.left_at) {
    await sql(
      `UPDATE chat_visitor_pages SET left_at = NOW(),
         duration_seconds = GREATEST(0, EXTRACT(EPOCH FROM (NOW() - entered_at))::int)
       WHERE id = $1`,
      [latest.id],
    );
  }
  const seq = (latest?.seq ?? 0) + 1;
  await sql(
    `INSERT INTO chat_visitor_pages (visitor_id, visit_id, path, title, entered_at, seq)
     VALUES ($1,$2,$3,$4,NOW(),$5)`,
    [visitorId, visitId, page, title, seq],
  );
  await sql("UPDATE chat_visits SET pages_count = pages_count + 1, exit_page = $2, last_seen_at = NOW() WHERE id = $1", [visitId, page]).catch(() => {});
  await sql(
    `UPDATE chat_visitors SET current_page = $2, current_page_title = $3,
       landing_page = CASE WHEN landing_page = '' THEN $2 ELSE landing_page END,
       current_visit_id = $4, last_seen_at = NOW(), last_active_at = NOW(), updated_at = NOW()
     WHERE id = $1`,
    [visitorId, page, title, visitId],
  );
  if (emitEvents && from && from !== page && settings.notifyNavigation) {
    const visitor = await getVisitor(visitorId);
    const conv = await getActiveConversation(visitorId);
    if (visitor && conv) {
      const label = visitorLabel(visitor);
      const supportIds = await getSupportUserIds();
      const sameVisit = visitor.current_visit_id === visitId;
      await emitChatEvent({
        type: "visitor_navigation",
        conversationId: conv.id,
        visitorId,
        actorType: "visitor",
        payload: { label, from, to: page, title, sameVisit },
        push: {
          title: `${label} is browsing`,
          body: `Moved from ${from} to ${page}${title ? ` — ${title}` : ""}`,
          url: `/agent?chat=${conv.id}&visitor=${visitorId}`,
          tag: `nav-${visitorId}`,
        },
        targetUserIds: supportIds,
      });
    }
  }
  return { changed: true, from };
}

export async function trackVisitorPage(input: {
  visitorId: string;
  visitId?: string;
  page: string;
  title?: string;
  referrer?: string;
}): Promise<{ ok: boolean; visitId: string; changed: boolean }> {
  const visitor = await getVisitor(input.visitorId);
  if (!visitor) return { ok: false, visitId: "", changed: false };
  const settings = await getChatSettings();
  await sweepStaleVisitors();
  const fresh = await getVisitor(input.visitorId);
  if (!fresh) return { ok: false, visitId: "", changed: false };
  const wasOffline = !fresh.is_online;
  const visitId = input.visitId || fresh.current_visit_id;
  // Heartbeat (also flips online/returned state if the visitor came back).
  await sql(
    `UPDATE chat_visitors SET
       total_active_seconds = total_active_seconds + CASE WHEN is_online THEN LEAST(45, GREATEST(0, EXTRACT(EPOCH FROM (NOW() - last_seen_at))::int)) ELSE 0 END,
       is_online = TRUE,
       returned_at = CASE WHEN is_online THEN returned_at ELSE NOW() END,
       left_at = NULL,
       last_seen_at = NOW(), last_active_at = NOW(), updated_at = NOW()
     WHERE id = $1`,
    [input.visitorId],
  );
  await sql("UPDATE chat_visits SET last_seen_at = NOW() WHERE id = $1", [visitId]).catch(() => {});
  const res = await trackPageViewInternal(
    input.visitorId,
    visitId,
    cleanPagePath(input.page),
    safeTitle(input.title),
    settings,
    asString(input.referrer, 300),
    true,
  );
  if (wasOffline) {
    const after = await getVisitor(input.visitorId);
    if (after) {
      const conv = await getActiveConversation(input.visitorId);
      const label = visitorLabel(after);
      const location = [after.city, after.country].filter(Boolean).join(", ");
      if (settings.notifyNewVisitor) {
        await emitChatEvent({
          type: "visitor_returned",
          conversationId: conv?.id ?? null,
          visitorId: after.id,
          actorType: "visitor",
          payload: { label, page: after.current_page, title: after.current_page_title, city: after.city, country: after.country, deviceType: after.device_type, language: after.language, location },
          push: {
            title: "Visitor returned to the chat",
            body: `${label} is back${location ? ` from ${location}` : ""} and viewing ${after.current_page}`,
            url: conv ? `/agent?chat=${conv.id}` : "/agent",
            tag: `visitor-${after.id}`,
          },
          targetUserIds: await getSupportUserIds(),
        });
      }
    }
  }
  return { ok: true, visitId, changed: res.changed };
}

export async function heartbeatVisitor(visitorId: string, visitId?: string): Promise<void> {
  await sweepStaleVisitors();
  await sql(
    `UPDATE chat_visitors SET
       total_active_seconds = total_active_seconds + CASE WHEN is_online THEN LEAST(45, GREATEST(0, EXTRACT(EPOCH FROM (NOW() - last_seen_at))::int)) ELSE 0 END,
       is_online = TRUE,
       returned_at = CASE WHEN is_online THEN returned_at ELSE NOW() END,
       left_at = NULL,
       last_seen_at = NOW(), last_active_at = NOW(), updated_at = NOW()
     WHERE id = $1`,
    [visitorId],
  );
  if (visitId) await sql("UPDATE chat_visits SET last_seen_at = NOW() WHERE id = $1", [visitId]).catch(() => {});
}

export async function updateVisitorProfile(visitorId: string, input: { name?: unknown; email?: unknown }): Promise<{ ok: boolean; error?: string; visitor?: VisitorRow }> {
  const visitor = await getVisitor(visitorId);
  if (!visitor) return { ok: false, error: "Visitor not found." };
  const name = asString(input.name, 80);
  const email = asString(input.email, 160).toLowerCase();
  if (email && !isEmail(email)) return { ok: false, error: "Please enter a valid email address." };
  const res = await sql<VisitorRow>(
    "UPDATE chat_visitors SET name = $2, email = $3, updated_at = NOW() WHERE id = $1 RETURNING *",
    [visitorId, name || visitor.name, email || visitor.email],
  );
  const conv = await getActiveConversation(visitorId);
  await emitChatEvent({
    type: "profile_updated",
    conversationId: conv?.id ?? null,
    visitorId,
    actorType: "visitor",
    payload: { name: res.rows[0].name, email: res.rows[0].email },
  });
  return { ok: true, visitor: res.rows[0] };
}

export async function setVisitorTyping(visitorId: string, typing: boolean): Promise<void> {
  if (typing) {
    await sql("UPDATE chat_visitors SET is_typing = TRUE, typing_until = NOW() + INTERVAL '7 seconds' WHERE id = $1", [visitorId]);
  } else {
    await sql("UPDATE chat_visitors SET is_typing = FALSE, typing_until = NULL WHERE id = $1", [visitorId]);
  }
}

export type WidgetPollResult = {
  ok: boolean;
  messages: VisitorMessageView[];
  conversation: WidgetBootData["conversation"] | null;
  agentTyping: boolean;
  config: Pick<ChatWidgetBoot, "enabled" | "showTypingAgent" | "showAiTyping" | "handoffEnabled" | "collectEmail" | "accent" | "accent2" | "welcomeMessage" | "aiName" | "aiEnabled">;
  serverTime: string;
};

export async function pollWidget(input: {
  visitorId: string;
  conversationPublicId?: string;
  afterId?: number;
  visitId?: string;
  markRead?: boolean;
}): Promise<WidgetPollResult> {
  const settings = await getChatSettings();
  const visitor = await getVisitor(input.visitorId);
  const config = {
    enabled: settings.enabled,
    showTypingAgent: settings.showTypingAgent,
    showAiTyping: settings.showAiTyping,
    handoffEnabled: settings.handoffEnabled,
    collectEmail: settings.collectEmail,
    accent: settings.accent,
    accent2: settings.accent2,
    welcomeMessage: settings.welcomeMessage,
    aiName: settings.aiName,
    aiEnabled: settings.aiEnabled,
  };
  if (!visitor) return { ok: false, messages: [], conversation: null, agentTyping: false, config, serverTime: new Date().toISOString() };
  let conv = input.conversationPublicId ? await getConversationByPublic(input.conversationPublicId) : await getActiveConversation(visitor.id);
  if (!conv || conv.visitor_id !== visitor.id) {
    conv = await getActiveConversation(visitor.id);
  }
  if (!conv) return { ok: true, messages: [], conversation: null, agentTyping: false, config, serverTime: new Date().toISOString() };
  const after = Math.max(0, asInt(input.afterId, 0));
  let rows = await getMessages(conv.id, after, 120);
  if (!after) {
    rows = rows.slice(-120);
  }
  rows = rows.filter((m) => m.kind !== "note" && m.sender_type !== "note" && m.kind !== "system_private");
  if (input.markRead !== false) {
    await sql(
      "UPDATE chat_messages SET delivered_at = COALESCE(delivered_at, NOW()), read_at = COALESCE(read_at, NOW()) WHERE conversation_id = $1 AND sender_type IN ('ai','agent','system') AND read_at IS NULL",
      [conv.id],
    ).catch(() => {});
    if (conv.unread_visitor_count > 0) await sql("UPDATE chat_conversations SET unread_visitor_count = 0 WHERE id = $1", [conv.id]).catch(() => {});
    conv = { ...conv, unread_visitor_count: 0 };
  }
  return {
    ok: true,
    messages: rows.map(visitorMessageView),
    conversation: widgetConversation(conv, await assignedAgentName(conv)),
    agentTyping: await isAgentTyping(conv, settings),
    config,
    serverTime: new Date().toISOString(),
  };
}

export async function triggerHandoff(
  conversationId: number,
  reason: string,
  settings?: ChatSettings,
): Promise<{ conversation: ConversationRow | null; systemMessage: MessageRow | null; alreadyWaiting: boolean }> {
  const conv = await getConversation(conversationId);
  if (!conv) return { conversation: null, systemMessage: null, alreadyWaiting: false };
  const s = settings || (await getChatSettings());
  if (conv.status === "assigned" && conv.assigned_agent_id) return { conversation: conv, systemMessage: null, alreadyWaiting: false };
  if (conv.status === "waiting" && conv.handoff_requested_at) {
    return { conversation: conv, systemMessage: null, alreadyWaiting: true };
  }
  const visitor = await getVisitor(conv.visitor_id);
  if (!visitor) return { conversation: conv, systemMessage: null, alreadyWaiting: false };
  const updatedRes = await sql<ConversationRow>(
    `UPDATE chat_conversations SET status = 'waiting', handoff_requested_at = COALESCE(handoff_requested_at, NOW()),
       handoff_reason = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
    [conversationId, reason.slice(0, 200)],
  );
  const english = "I'm connecting you with a human support specialist now. Please stay in this chat — an agent will join shortly and can already see our conversation.";
  const lang = normalizeChatLanguage(visitor.language || conv.language);
  const tr = await translateForVisitor(english, lang);
  const msg = await insertMessage({
    conversationId,
    senderType: "system",
    senderName: s.widgetName || "Recoverly Support",
    content: english,
    englishText: english,
    visitorText: tr.text,
    language: lang,
    translated: tr.translated,
    translationError: tr.error,
    kind: "handoff",
    meta: { handoff: true },
  });
  await updateConversationAfterMessage(conversationId, "system", english, msg.created_at, { unreadVisitor: true });
  const label = visitorLabel(visitor);
  const location = [visitor.city, visitor.country].filter(Boolean).join(", ");
  const supportIds = await getSupportUserIds();
  await emitChatEvent({
    type: "handoff_requested",
    conversationId,
    visitorId: visitor.id,
    actorType: "visitor",
    payload: { label, page: visitor.current_page, reason, language: lang, location },
    push: {
      title: "Visitor is waiting for an agent",
      body: `${label}${location ? ` · ${location}` : ""} asked to speak with a human${reason === "auto" ? " (AI could not fully resolve the question)" : ""}. Tap to join the chat.`,
      url: `/agent?chat=${conversationId}`,
      tag: `handoff-${conversationId}`,
      requireInteraction: true,
    },
    targetUserIds: supportIds,
  });
  return { conversation: updatedRes.rows[0], systemMessage: msg, alreadyWaiting: false };
}

async function pushTargetsForConversation(conv: ConversationRow): Promise<number[]> {
  try {
    const admins = await sql<{ id: number }>("SELECT id FROM users WHERE role = 'admin' AND status = 'active'");
    const ids = new Set(admins.rows.map((r) => r.id));
    if (conv.assigned_agent_id) ids.add(conv.assigned_agent_id);
    if (ids.size === 0) return getSupportUserIds();
    return Array.from(ids);
  } catch {
    return getSupportUserIds();
  }
}

export type VisitorSendResult = {
  ok: boolean;
  error?: string;
  visitorMessage?: VisitorMessageView;
  aiMessage?: VisitorMessageView;
  conversation?: WidgetBootData["conversation"];
  agentTyping?: boolean;
};

export async function sendVisitorMessage(input: {
  visitorId: string;
  conversationPublicId: string;
  text: string;
  clientId?: string;
  language?: string;
}): Promise<VisitorSendResult> {
  const settings = await getChatSettings();
  const visitor = await getVisitor(input.visitorId);
  if (!visitor) return { ok: false, error: "Session expired. Please refresh the page." };
  const conv = await getConversationByPublic(input.conversationPublicId);
  if (!conv || conv.visitor_id !== visitor.id) return { ok: false, error: "Conversation not found." };
  const text = input.text.trim().slice(0, 4000);
  if (!text) return { ok: false, error: "Please type a message." };
  const lang = normalizeChatLanguage(input.language || visitor.language || conv.language);
  if (lang !== visitor.language) {
    await sql("UPDATE chat_visitors SET language = $2 WHERE id = $1", [visitor.id, lang]);
  }
  if (conv.language !== lang) {
    await sql("UPDATE chat_conversations SET language = $2 WHERE id = $1", [conv.id, lang]);
  }

  // Translate the visitor's message to English so agents (and the AI) understand it.
  const trEn = await translateToEnglish(text, lang);
  const visitorMsg = await insertMessage({
    conversationId: conv.id,
    senderType: "visitor",
    senderName: visitor.name || "Visitor",
    content: text,
    englishText: trEn.text,
    visitorText: text,
    language: lang,
    translated: trEn.translated,
    translationError: lang !== "en" && !trEn.translated ? "Translation unavailable" : "",
    kind: "text",
    clientId: asString(input.clientId, 80),
  });
  const reopen = conv.status === "closed";
  await updateConversationAfterMessage(conv.id, "visitor", trEn.text, visitorMsg.created_at, { unreadAgent: true, reopen });
  if (reopen) {
    await sql("UPDATE chat_conversations SET assigned_agent_id = NULL, assigned_at = NULL, handoff_requested_at = NULL, handoff_reason = '', closed_at = NULL, ai_enabled = TRUE WHERE id = $1", [conv.id]);
  }
  await sql("UPDATE chat_visitors SET is_online = TRUE, last_seen_at = NOW(), last_active_at = NOW(), is_typing = FALSE, typing_until = NULL WHERE id = $1", [visitor.id]);

  // Reload conversation after possible reopen.
  let freshConv = (await getConversation(conv.id))!;
  const label = visitorLabel(visitor);
  if (settings.notifyMessages) {
    const targets = await pushTargetsForConversation(freshConv);
    const preview = trEn.text.length > 150 ? `${trEn.text.slice(0, 147)}…` : trEn.text;
    await emitChatEvent({
      type: "new_message",
      conversationId: conv.id,
      visitorId: visitor.id,
      actorType: "visitor",
      payload: { label, preview, language: lang, assignedAgentId: freshConv.assigned_agent_id, page: visitor.current_page },
      push: {
        title: freshConv.assigned_agent_id ? `New message from ${label}` : `New chat message from ${label}`,
        body: preview,
        url: `/agent?chat=${conv.id}`,
        tag: `msg-${conv.id}`,
      },
      targetUserIds: targets,
    });
  }

  let aiRow: MessageRow | null = null;
  let handoffNow = false;

  // AI auto-reply only while the conversation is still in AI mode and unassigned.
  if (settings.aiEnabled && freshConv.ai_enabled && !freshConv.assigned_agent_id && freshConv.status === "ai") {
    const historyRows = (await getMessages(conv.id, 0, 80)).filter((m) => m.kind !== "note" && m.sender_type !== "note");
    const history = historyRows.map((m) => ({ sender_type: m.sender_type, content: m.content, english_text: m.english_text, kind: m.kind }));
    const facts = await getPublicFacts();
    const account = visitor.user_id ? await getAccountSnapshot(visitor.user_id) : null;
    const reply = await generateAiReply({
      text: trEn.text,
      history: history.slice(0, -1),
      visitor: { name: visitor.name, email: visitor.email, language: lang },
      settings,
      page: visitor.current_page,
      pageTitle: visitor.current_page_title,
      facts,
      account,
    });

    // Count consecutive fallback AI replies to auto-handoff when the AI is repeatedly unsure.
    let prevFallbacks = 0;
    for (let i = historyRows.length - 1; i >= 0; i -= 1) {
      const m = historyRows[i];
      if (m.sender_type !== "ai") continue;
      if (m.meta && (m.meta as Record<string, unknown>).fallback === true) prevFallbacks += 1;
      else break;
    }
    let autoHandoff = false;
    let content = reply.content;
    if (reply.fallback && settings.handoffEnabled && prevFallbacks + 1 >= settings.autoHandoffAfter) {
      autoHandoff = true;
      content = `${content}\n\nI'd really like to make sure you get the right answer, so I'm bringing in a human specialist for you now.`;
    }

    const tr = await translateForVisitor(content, lang);
    aiRow = await insertMessage({
      conversationId: conv.id,
      senderType: "ai",
      senderName: settings.aiName,
      content,
      englishText: content,
      visitorText: tr.text,
      language: lang,
      translated: tr.translated,
      translationError: tr.error,
      kind: "text",
      meta: {
        links: reply.links,
        quickReplies: reply.quickReplies,
        intent: reply.intent,
        matched: reply.matched,
        fallback: reply.fallback,
        source: reply.source,
        handoff: reply.handoff || autoHandoff,
      },
    });
    await updateConversationAfterMessage(conv.id, "ai", content, aiRow.created_at, { unreadVisitor: true });

    if ((reply.handoff || autoHandoff) && settings.handoffEnabled) {
      const res = await triggerHandoff(conv.id, autoHandoff ? "auto" : "ai_handoff", settings);
      handoffNow = true;
      freshConv = res.conversation || (await getConversation(conv.id))!;
    } else {
      freshConv = (await getConversation(conv.id))!;
    }
  } else {
    freshConv = (await getConversation(conv.id))!;
  }

  return {
    ok: true,
    visitorMessage: visitorMessageView(visitorMsg),
    aiMessage: aiRow ? visitorMessageView(aiRow) : undefined,
    conversation: widgetConversation(freshConv, await assignedAgentName(freshConv)),
    agentTyping: handoffNow ? false : await isAgentTyping(freshConv, settings),
  };
}

export async function requestVisitorHandoff(input: {
  visitorId: string;
  conversationPublicId?: string;
  reason?: string;
}): Promise<{ ok: boolean; error?: string; systemMessage?: VisitorMessageView | null; conversation?: WidgetBootData["conversation"] }> {
  const settings = await getChatSettings();
  if (!settings.handoffEnabled) return { ok: false, error: "Human handoff is currently unavailable. Please email our support team." };
  const visitor = await getVisitor(input.visitorId);
  if (!visitor) return { ok: false, error: "Session expired." };
  const conv = input.conversationPublicId ? await getConversationByPublic(input.conversationPublicId) : await getActiveConversation(visitor.id);
  if (!conv || conv.visitor_id !== visitor.id) return { ok: false, error: "Conversation not found." };
  if (conv.assigned_agent_id) {
    return { ok: true, systemMessage: null, conversation: widgetConversation(conv, await assignedAgentName(conv)) };
  }
  const res = await triggerHandoff(conv.id, asString(input.reason, 160) || "visitor_requested", settings);
  const fresh = res.conversation || conv;
  return {
    ok: true,
    systemMessage: res.systemMessage ? visitorMessageView(res.systemMessage) : null,
    conversation: widgetConversation(fresh, await assignedAgentName(fresh)),
  };
}

export async function changeConversationLanguage(input: {
  visitorId: string;
  conversationPublicId?: string;
  language: string;
}): Promise<{ ok: boolean; error?: string; language?: string; messages?: VisitorMessageView[]; conversation?: WidgetBootData["conversation"] }> {
  const visitor = await getVisitor(input.visitorId);
  if (!visitor) return { ok: false, error: "Session expired." };
  const lang = normalizeChatLanguage(input.language);
  await sql("UPDATE chat_visitors SET language = $2, updated_at = NOW() WHERE id = $1", [visitor.id, lang]);
  const conv = input.conversationPublicId ? await getConversationByPublic(input.conversationPublicId) : await getActiveConversation(visitor.id);
  if (!conv || conv.visitor_id !== visitor.id) return { ok: false, error: "Conversation not found." };
  await sql("UPDATE chat_conversations SET language = $2, updated_at = NOW() WHERE id = $1", [conv.id, lang]);
  await retranslateRecent(conv.id, lang, 60);
  const rows = (await getMessages(conv.id, 0, 150)).filter((m) => m.kind !== "note" && m.sender_type !== "note" && m.kind !== "system_private");
  const fresh = (await getConversation(conv.id))!;
  await emitChatEvent({
    type: "language_changed",
    conversationId: conv.id,
    visitorId: visitor.id,
    actorType: "visitor",
    payload: { language: lang },
  });
  return { ok: true, language: lang, messages: rows.map(visitorMessageView), conversation: widgetConversation(fresh, await assignedAgentName(fresh)) };
}

/** Visitor clicked the launcher / opened the widget — clear unread and mark delivered. */
export async function markWidgetSeen(visitorId: string, conversationPublicId?: string): Promise<void> {
  const conv = conversationPublicId ? await getConversationByPublic(conversationPublicId) : await getActiveConversation(visitorId);
  if (!conv) return;
  await sql("UPDATE chat_conversations SET unread_visitor_count = 0 WHERE id = $1", [conv.id]).catch(() => {});
  await sql(
    "UPDATE chat_messages SET delivered_at = COALESCE(delivered_at, NOW()), read_at = COALESCE(read_at, NOW()) WHERE conversation_id = $1 AND sender_type IN ('ai','agent','system') AND read_at IS NULL",
    [conv.id],
  ).catch(() => {});
}

/** Insert a translated system notice into a conversation (used by agent/admin actions). */
export async function addSystemMessage(
  conversationId: number,
  english: string,
  settings: ChatSettings,
  meta: Record<string, unknown> = {},
  opts: { unreadVisitor?: boolean; updatePreview?: boolean } = {},
): Promise<MessageRow | null> {
  const conv = await getConversation(conversationId);
  if (!conv) return null;
  const visitor = await getVisitor(conv.visitor_id);
  const lang = normalizeChatLanguage(visitor?.language || conv.language || "en");
  const tr = await translateForVisitor(english, lang);
  const msg = await insertMessage({
    conversationId,
    senderType: "system",
    senderName: settings.widgetName || "Recoverly Support",
    content: english,
    englishText: english,
    visitorText: tr.text,
    language: lang,
    translated: tr.translated,
    translationError: tr.error,
    kind: "system",
    meta,
  });
  if (opts.updatePreview !== false) {
    await updateConversationAfterMessage(conversationId, "system", english, msg.created_at, { unreadVisitor: opts.unreadVisitor !== false });
  }
  return msg;
}
