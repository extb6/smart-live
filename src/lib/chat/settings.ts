import { DEFAULT_SETTINGS, sql } from "../db";
import { getSettings } from "../settings";

export type QuickReply = { label: string; message: string };

export type ChatSettings = {
  enabled: boolean;
  showPublic: boolean;
  showApp: boolean;
  pagesMode: "all" | "include" | "exclude";
  pages: string[];
  widgetName: string;
  tagline: string;
  companyName: string;
  icon: string;
  launcherText: string;
  showLauncherText: boolean;
  accent: string;
  accent2: string;
  position: "right" | "left";
  welcomeMessage: string;
  offlineMessage: string;
  aiEnabled: boolean;
  aiName: string;
  aiRole: string;
  aiAvatar: string;
  aiTone: string;
  aiGreeting: string;
  aiModel: string;
  quickReplies: QuickReply[];
  showTypingVisitor: boolean;
  showTypingAgent: boolean;
  showAiTyping: boolean;
  handoffEnabled: boolean;
  collectEmail: boolean;
  autoHandoffAfter: number;
  notifyNewVisitor: boolean;
  notifyNavigation: boolean;
  notifyMessages: boolean;
  soundEnabled: boolean;
  pushEnabled: boolean;
  vapidPublic: string;
  vapidPrivate: string;
};

export type ChatWidgetBoot = {
  enabled: boolean;
  showPublic: boolean;
  showApp: boolean;
  pagesMode: "all" | "include" | "exclude";
  pages: string[];
  widgetName: string;
  tagline: string;
  companyName: string;
  icon: string;
  launcherText: string;
  showLauncherText: boolean;
  accent: string;
  accent2: string;
  position: "right" | "left";
  welcomeMessage: string;
  offlineMessage: string;
  aiEnabled: boolean;
  aiName: string;
  aiRole: string;
  aiAvatar: string;
  quickReplies: QuickReply[];
  showTypingAgent: boolean;
  showAiTyping: boolean;
  handoffEnabled: boolean;
  collectEmail: boolean;
  soundEnabled: boolean;
};

const truthy = (v: string | undefined, fallback = true) => (v === undefined ? fallback : v !== "false");

export function parseQuickReplies(raw: string | undefined): QuickReply[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: QuickReply[] = [];
    for (const item of parsed) {
      if (typeof item === "string" && item.trim()) out.push({ label: item.trim().slice(0, 60), message: item.trim().slice(0, 120) });
      else if (item && typeof item === "object") {
        const obj = item as Record<string, unknown>;
        const label = String(obj.label ?? "").trim();
        const message = String(obj.message ?? label).trim();
        if (label) out.push({ label: label.slice(0, 60), message: message.slice(0, 120) });
      }
    }
    return out.slice(0, 8);
  } catch {
    return [];
  }
}

export function parseChatPages(raw: string | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return Array.from(
        new Set(
          parsed
            .map((p) => String(p ?? "").trim())
            .filter((p) => p.startsWith("/") && !p.startsWith("//") && !p.startsWith("/admin") && !p.startsWith("/agent")),
        ),
      ).slice(0, 200);
    }
  } catch {
    /* fall through to comma-separated */
  }
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p.startsWith("/") && !p.startsWith("//") && !p.startsWith("/admin") && !p.startsWith("/agent")),
    ),
  ).slice(0, 200);
}

function renderCopy(text: string, vars: { aiName: string; company: string; widgetName: string }): string {
  return (text || "")
    .replace(/\{ai_name\}/g, vars.aiName)
    .replace(/\{company\}/g, vars.company)
    .replace(/\{widget_name\}/g, vars.widgetName);
}

export function chatSettingsFromMap(s: Record<string, string>): ChatSettings {
  const pagesMode = s.live_chat_pages_mode === "include" || s.live_chat_pages_mode === "exclude" ? s.live_chat_pages_mode : "all";
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(s.live_chat_accent || "") ? s.live_chat_accent : "#10d98c";
  const accent2 = /^#[0-9a-fA-F]{3,8}$/.test(s.live_chat_accent_2 || "") ? s.live_chat_accent_2 : "#22d3ee";
  const auto = Number(s.live_chat_auto_handoff_after);
  return {
    enabled: truthy(s.live_chat_enabled, true),
    showPublic: truthy(s.live_chat_show_public, true),
    showApp: truthy(s.live_chat_show_app, true),
    pagesMode,
    pages: parseChatPages(s.live_chat_pages),
    widgetName: s.live_chat_widget_name || "Recoverly Support",
    tagline: s.live_chat_widget_tagline || "AI + human support · Typically replies instantly",
    companyName: s.live_chat_company_display_name || s.company_name || "Recoverly",
    icon: s.live_chat_icon || "/brand/recoverly-mark.png",
    launcherText: s.live_chat_launcher_text || "Chat with us",
    showLauncherText: truthy(s.live_chat_show_launcher_text, true),
    accent,
    accent2,
    position: s.live_chat_position === "left" ? "left" : "right",
    welcomeMessage:
      s.live_chat_welcome_message ||
      "Hi there 👋 I'm {ai_name}, your Recoverly assistant. Ask me anything about your account, deposits, plans, trading or our services.",
    offlineMessage:
      s.live_chat_offline_message ||
      "Our team is currently offline. Leave your question here and our AI assistant will help right away.",
    aiEnabled: truthy(s.live_chat_ai_enabled, true),
    aiName: s.live_chat_ai_name || "Ava",
    aiRole: s.live_chat_ai_role || "Recoverly AI Assistant",
    aiAvatar: s.live_chat_ai_avatar || "",
    aiTone: s.live_chat_ai_tone || DEFAULT_SETTINGS.live_chat_ai_tone,
    aiGreeting: s.live_chat_ai_greeting || "Hello! Welcome to {company}. I'm {ai_name}. How can I make your day easier?",
    aiModel: s.live_chat_ai_model || "",
    quickReplies: parseQuickReplies(s.live_chat_quick_replies),
    showTypingVisitor: truthy(s.live_chat_show_typing_visitor, true),
    showTypingAgent: truthy(s.live_chat_show_typing_agent, true),
    showAiTyping: truthy(s.live_chat_show_ai_typing, true),
    handoffEnabled: truthy(s.live_chat_handoff_enabled, true),
    collectEmail: truthy(s.live_chat_collect_email, true),
    autoHandoffAfter: Number.isFinite(auto) ? Math.max(1, Math.min(6, Math.floor(auto))) : 2,
    notifyNewVisitor: truthy(s.live_chat_notify_new_visitor, true),
    notifyNavigation: truthy(s.live_chat_notify_navigation, true),
    notifyMessages: truthy(s.live_chat_notify_messages, true),
    soundEnabled: truthy(s.live_chat_sound_enabled, true),
    pushEnabled: truthy(s.live_chat_push_enabled, true),
    vapidPublic: s.live_chat_vapid_public || "",
    vapidPrivate: s.live_chat_vapid_private || "",
  };
}

export async function getChatSettings(): Promise<ChatSettings> {
  const map = await getSettings();
  return chatSettingsFromMap(map);
}

export function toWidgetBoot(settings: ChatSettings): ChatWidgetBoot {
  const vars = { aiName: settings.aiName, company: settings.companyName, widgetName: settings.widgetName };
  return {
    enabled: settings.enabled,
    showPublic: settings.showPublic,
    showApp: settings.showApp,
    pagesMode: settings.pagesMode,
    pages: settings.pages,
    widgetName: settings.widgetName,
    tagline: settings.tagline,
    companyName: settings.companyName,
    icon: settings.icon,
    launcherText: settings.launcherText,
    showLauncherText: settings.showLauncherText,
    accent: settings.accent,
    accent2: settings.accent2,
    position: settings.position,
    welcomeMessage: renderCopy(settings.welcomeMessage, vars),
    offlineMessage: renderCopy(settings.offlineMessage, vars),
    aiEnabled: settings.aiEnabled,
    aiName: settings.aiName,
    aiRole: settings.aiRole,
    aiAvatar: settings.aiAvatar,
    quickReplies: settings.quickReplies,
    showTypingAgent: settings.showTypingAgent,
    showAiTyping: settings.showAiTyping,
    handoffEnabled: settings.handoffEnabled,
    collectEmail: settings.collectEmail,
    soundEnabled: settings.soundEnabled,
  };
}

/** Used by server-rendered copy (AI replies, system messages). */
export function chatCopy(settings: ChatSettings, text: string): string {
  return renderCopy(text, { aiName: settings.aiName, company: settings.companyName, widgetName: settings.widgetName });
}

/** Admin-editable setting keys. Values may be string, boolean, number or (for pages/quick replies) an array. */
export const EDITABLE_CHAT_SETTING_KEYS = [
  "live_chat_enabled",
  "live_chat_show_public",
  "live_chat_show_app",
  "live_chat_pages_mode",
  "live_chat_pages",
  "live_chat_widget_name",
  "live_chat_widget_tagline",
  "live_chat_company_display_name",
  "live_chat_icon",
  "live_chat_launcher_text",
  "live_chat_show_launcher_text",
  "live_chat_accent",
  "live_chat_accent_2",
  "live_chat_position",
  "live_chat_welcome_message",
  "live_chat_offline_message",
  "live_chat_ai_enabled",
  "live_chat_ai_name",
  "live_chat_ai_role",
  "live_chat_ai_avatar",
  "live_chat_ai_tone",
  "live_chat_ai_greeting",
  "live_chat_ai_model",
  "live_chat_quick_replies",
  "live_chat_show_typing_visitor",
  "live_chat_show_typing_agent",
  "live_chat_show_ai_typing",
  "live_chat_handoff_enabled",
  "live_chat_collect_email",
  "live_chat_auto_handoff_after",
  "live_chat_notify_new_visitor",
  "live_chat_notify_navigation",
  "live_chat_notify_messages",
  "live_chat_sound_enabled",
  "live_chat_push_enabled",
] as const;

export type EditableChatSettingKey = (typeof EDITABLE_CHAT_SETTING_KEYS)[number];

export function normalizeChatSettingValue(key: EditableChatSettingKey, value: unknown): string {
  if (key === "live_chat_pages") {
    if (Array.isArray(value)) {
      return JSON.stringify(
        value
          .map((v) => String(v ?? "").trim())
          .filter((v) => v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/admin") && !v.startsWith("/agent"))
          .slice(0, 200),
      );
    }
    return JSON.stringify(parseChatPages(String(value ?? "")));
  }
  if (key === "live_chat_quick_replies") {
    if (Array.isArray(value)) {
      const list = value
        .map((item) => {
          if (typeof item === "string") return { label: item.trim().slice(0, 60), message: item.trim().slice(0, 120) };
          const obj = (item ?? {}) as Record<string, unknown>;
          const label = String(obj.label ?? "").trim().slice(0, 60);
          return { label, message: String(obj.message ?? label).trim().slice(0, 120) };
        })
        .filter((item) => item.label)
        .slice(0, 8);
      return JSON.stringify(list);
    }
    return JSON.stringify(parseQuickReplies(String(value ?? "")));
  }
  if (typeof value === "boolean") return value ? "true" : "false";
  if (key === "live_chat_pages_mode") {
    return value === "include" || value === "exclude" ? value : "all";
  }
  if (key === "live_chat_position") return value === "left" ? "left" : "right";
  if (key === "live_chat_accent" || key === "live_chat_accent_2") {
    const str = String(value ?? "").trim();
    return /^#[0-9a-fA-F]{3,8}$/.test(str) ? str : key === "live_chat_accent" ? "#10d98c" : "#22d3ee";
  }
  if (key === "live_chat_auto_handoff_after") {
    const n = Number(value);
    return String(Number.isFinite(n) ? Math.max(1, Math.min(6, Math.floor(n))) : 2);
  }
  const max = key === "live_chat_welcome_message" || key === "live_chat_offline_message" || key === "live_chat_ai_tone" ? 2000 : 300;
  return String(value ?? "").trim().slice(0, max);
}

export async function saveChatSettings(input: Record<string, unknown>): Promise<{ saved: number; skipped: string[] }> {
  let saved = 0;
  const skipped: string[] = [];
  const allowed = new Set<string>(EDITABLE_CHAT_SETTING_KEYS);
  for (const [key, value] of Object.entries(input)) {
    if (!allowed.has(key)) {
      skipped.push(key);
      continue;
    }
    const normalized = normalizeChatSettingValue(key as EditableChatSettingKey, value);
    await sql(
      `INSERT INTO settings (key, value, updated_at) VALUES ($1,$2,NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [key, normalized],
    );
    saved += 1;
  }
  return { saved, skipped };
}

export async function setChatSettingRaw(key: string, value: string): Promise<void> {
  await sql(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1,$2,NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [key, value],
  );
}
