"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BellRing,
  Bot,
  CheckCircle2,
  Info,
  Loader2,
  MessageSquare,
  Palette,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Smile,
  Sparkles,
  Trash2,
  Type,
  Wand2,
  Zap,
} from "lucide-react";
import type { AdminChatSettingsView } from "@/lib/chat/admin-service";
import { Field, NoticeBar, SectionCard, SwitchRow, inputClass, selectClass, textareaClass, useNotice } from "./ui";

type QuickReply = { label: string; message: string };

type FormState = {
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
};

function toForm(s: AdminChatSettingsView): FormState {
  return {
    widgetName: s.widgetName,
    tagline: s.tagline,
    companyName: s.companyName,
    icon: s.icon,
    launcherText: s.launcherText,
    showLauncherText: s.showLauncherText,
    accent: s.accent,
    accent2: s.accent2,
    position: s.position,
    welcomeMessage: s.welcomeMessage,
    offlineMessage: s.offlineMessage,
    aiEnabled: s.aiEnabled,
    aiName: s.aiName,
    aiRole: s.aiRole,
    aiAvatar: s.aiAvatar,
    aiTone: s.aiTone,
    aiGreeting: s.aiGreeting,
    aiModel: s.aiModel,
    quickReplies: s.quickReplies.map((q) => ({ ...q })),
    showTypingVisitor: s.showTypingVisitor,
    showTypingAgent: s.showTypingAgent,
    showAiTyping: s.showAiTyping,
    handoffEnabled: s.handoffEnabled,
    collectEmail: s.collectEmail,
    autoHandoffAfter: s.autoHandoffAfter,
    notifyNewVisitor: s.notifyNewVisitor,
    notifyNavigation: s.notifyNavigation,
    notifyMessages: s.notifyMessages,
    soundEnabled: s.soundEnabled,
    pushEnabled: s.pushEnabled,
  };
}

function toPayload(f: FormState): Record<string, unknown> {
  return {
    live_chat_widget_name: f.widgetName,
    live_chat_widget_tagline: f.tagline,
    live_chat_company_display_name: f.companyName,
    live_chat_icon: f.icon,
    live_chat_launcher_text: f.launcherText,
    live_chat_show_launcher_text: f.showLauncherText,
    live_chat_accent: f.accent,
    live_chat_accent_2: f.accent2,
    live_chat_position: f.position,
    live_chat_welcome_message: f.welcomeMessage,
    live_chat_offline_message: f.offlineMessage,
    live_chat_ai_enabled: f.aiEnabled,
    live_chat_ai_name: f.aiName,
    live_chat_ai_role: f.aiRole,
    live_chat_ai_avatar: f.aiAvatar,
    live_chat_ai_tone: f.aiTone,
    live_chat_ai_greeting: f.aiGreeting,
    live_chat_ai_model: f.aiModel,
    live_chat_quick_replies: f.quickReplies.filter((q) => q.label.trim()),
    live_chat_show_typing_visitor: f.showTypingVisitor,
    live_chat_show_typing_agent: f.showTypingAgent,
    live_chat_show_ai_typing: f.showAiTyping,
    live_chat_handoff_enabled: f.handoffEnabled,
    live_chat_collect_email: f.collectEmail,
    live_chat_auto_handoff_after: f.autoHandoffAfter,
    live_chat_notify_new_visitor: f.notifyNewVisitor,
    live_chat_notify_navigation: f.notifyNavigation,
    live_chat_notify_messages: f.notifyMessages,
    live_chat_sound_enabled: f.soundEnabled,
    live_chat_push_enabled: f.pushEnabled,
  };
}

function renderCopy(text: string, f: FormState): string {
  return (text || "")
    .replace(/\{ai_name\}/g, f.aiName || "Ava")
    .replace(/\{company\}/g, f.companyName || "Recoverly")
    .replace(/\{widget_name\}/g, f.widgetName || "Support");
}

const COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;

export function AdminAppearanceTab({ settings, onSettings }: { settings: AdminChatSettingsView; onSettings: (s: AdminChatSettingsView) => void }) {
  const { notice, showNotice } = useNotice();
  const initial = useMemo(() => toForm(settings), [settings]);
  const [form, setForm] = useState<FormState>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(toForm(settings));
  }, [settings]);

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateQuickReply(index: number, patch: Partial<QuickReply>) {
    setForm((prev) => ({ ...prev, quickReplies: prev.quickReplies.map((q, i) => (i === index ? { ...q, ...patch } : q)) }));
  }

  async function save() {
    if (saving) return;
    if (!COLOR_RE.test(form.accent) || !COLOR_RE.test(form.accent2)) {
      showNotice("error", "Accent colours must be valid hex values, for example #10d98c.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/chat/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ settings: toPayload(form) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        showNotice("error", data?.error || "Unable to save the settings.");
        return;
      }
      if (data.settings) onSettings(data.settings as AdminChatSettingsView);
      showNotice("success", `Saved ${data.saved ?? 0} settings. The live widget picks up the changes immediately.`);
    } catch {
      showNotice("error", "Unable to save the settings right now.");
    } finally {
      setSaving(false);
    }
  }

  const accent = COLOR_RE.test(form.accent) ? form.accent : "#10d98c";
  const accent2 = COLOR_RE.test(form.accent2) ? form.accent2 : "#22d3ee";
  const previewVars = { "--rc-accent": accent, "--rc-accent-2": accent2 } as React.CSSProperties;
  const quickPreview = form.quickReplies.filter((q) => q.label.trim()).slice(0, 4);
  const sampleName = form.aiName || "Ava";

  return (
    <div className="space-y-4">
      <NoticeBar notice={notice} />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          {/* Identity & launcher */}
          <SectionCard title="Widget identity & launcher" description="How the chat bubble and header look across the site." icon={Type}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Widget name" hint="Shown in the chat header and system messages.">
                <input value={form.widgetName} onChange={(e) => set("widgetName", e.target.value)} className={inputClass} maxLength={60} placeholder="Recoverly Support" />
              </Field>
              <Field label="Company display name" hint="Used for the {company} placeholder in greetings.">
                <input value={form.companyName} onChange={(e) => set("companyName", e.target.value)} className={inputClass} maxLength={60} placeholder="Recoverly" />
              </Field>
              <Field label="Tagline" hint="Small line under the widget name." className="sm:col-span-2">
                <input value={form.tagline} onChange={(e) => set("tagline", e.target.value)} className={inputClass} maxLength={120} placeholder="AI + human support · Typically replies instantly" />
              </Field>
              <Field label="Launcher text" hint="Label beside the floating chat button.">
                <input value={form.launcherText} onChange={(e) => set("launcherText", e.target.value)} className={inputClass} maxLength={40} placeholder="Chat with us" />
              </Field>
              <Field label="Widget icon URL" hint="Leave the default or paste an https:// image URL or /path.">
                <input value={form.icon} onChange={(e) => set("icon", e.target.value)} className={inputClass} maxLength={300} placeholder="/brand/recoverly-mark.png" />
              </Field>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <Field label="Accent colour" hint="Primary buttons, bubbles and highlights.">
                <div className="flex items-center gap-2">
                  <input type="color" value={accent} onChange={(e) => set("accent", e.target.value)} className="h-10 w-11 shrink-0 cursor-pointer rounded-xl border border-white/[0.08] bg-white/[0.03] p-1" aria-label="Accent colour picker" />
                  <input value={form.accent} onChange={(e) => set("accent", e.target.value)} className={inputClass} maxLength={9} placeholder="#10d98c" />
                </div>
              </Field>
              <Field label="Secondary accent" hint="Gradient end for outgoing bubbles.">
                <div className="flex items-center gap-2">
                  <input type="color" value={accent2} onChange={(e) => set("accent2", e.target.value)} className="h-10 w-11 shrink-0 cursor-pointer rounded-xl border border-white/[0.08] bg-white/[0.03] p-1" aria-label="Secondary accent colour picker" />
                  <input value={form.accent2} onChange={(e) => set("accent2", e.target.value)} className={inputClass} maxLength={9} placeholder="#22d3ee" />
                </div>
              </Field>
              <Field label="Launcher position" hint="Corner of the screen on desktop.">
                <select value={form.position} onChange={(e) => set("position", e.target.value === "left" ? "left" : "right")} className={selectClass}>
                  <option value="right">Bottom right</option>
                  <option value="left">Bottom left</option>
                </select>
              </Field>
            </div>

            <div className="mt-3">
              <SwitchRow label="Show text label beside the launcher" hint="When off, only the circular chat button is shown." checked={form.showLauncherText} onChange={(v) => set("showLauncherText", v)} />
            </div>
          </SectionCard>

          {/* Messages */}
          <SectionCard title="Greetings & messages" description="Placeholders: {ai_name}, {company}, {widget_name}." icon={MessageSquare}>
            <div className="space-y-3">
              <Field label="Welcome message" hint="First message a visitor sees when they open the chat. Typed by the AI assistant.">
                <textarea value={form.welcomeMessage} onChange={(e) => set("welcomeMessage", e.target.value)} className={textareaClass} rows={3} maxLength={2000} />
              </Field>
              <Field label="AI greeting" hint="Opening line used when the AI starts a new conversation.">
                <textarea value={form.aiGreeting} onChange={(e) => set("aiGreeting", e.target.value)} className={textareaClass} rows={2} maxLength={600} />
              </Field>
              <Field label="Offline message" hint="Shown when no agents are available and the AI is turned off.">
                <textarea value={form.offlineMessage} onChange={(e) => set("offlineMessage", e.target.value)} className={textareaClass} rows={2} maxLength={2000} />
              </Field>
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11.5px] font-semibold text-slate-300">Quick replies</p>
                  <p className="text-[10.5px] text-slate-500">Suggested chips shown to visitors under the conversation (up to 8).</p>
                </div>
                <button
                  type="button"
                  disabled={form.quickReplies.length >= 8}
                  onClick={() => set("quickReplies", [...form.quickReplies, { label: "", message: "" }])}
                  className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-400/20 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {form.quickReplies.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/[0.1] px-3 py-4 text-center text-[11.5px] text-slate-500">No quick replies yet. Add short prompts like “Deposit not credited” or “Check withdrawal status”.</p>
              ) : (
                <ul className="space-y-2">
                  {form.quickReplies.map((q, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <input value={q.label} onChange={(e) => updateQuickReply(i, { label: e.target.value })} className={`${inputClass} sm:w-[36%]`} placeholder="Button label" maxLength={60} aria-label={`Quick reply ${i + 1} label`} />
                      <input value={q.message} onChange={(e) => updateQuickReply(i, { message: e.target.value })} className={`${inputClass} flex-1`} placeholder="Message sent when tapped (optional — defaults to label)" maxLength={120} aria-label={`Quick reply ${i + 1} message`} />
                      <button
                        type="button"
                        onClick={() => set("quickReplies", form.quickReplies.filter((_, idx) => idx !== i))}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-400/[0.06] text-rose-300 transition hover:bg-rose-400/15"
                        aria-label={`Remove quick reply ${i + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </SectionCard>

          {/* AI assistant */}
          <SectionCard
            title="AI assistant"
            description="The AI answers visitors in their own language using the public knowledge base and live platform data. It never reveals admin tools or staff-only screens."
            icon={Bot}
          >
            <div className="space-y-3">
              <SwitchRow label="AI assistant enabled" hint="When off, new conversations go straight to the human waiting queue." checked={form.aiEnabled} onChange={(v) => set("aiEnabled", v)} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Assistant name" hint="Shown as the sender name on AI replies.">
                  <input value={form.aiName} onChange={(e) => set("aiName", e.target.value)} className={inputClass} maxLength={40} placeholder="Ava" />
                </Field>
                <Field label="Assistant role / title" hint="Displayed under the name in the chat header.">
                  <input value={form.aiRole} onChange={(e) => set("aiRole", e.target.value)} className={inputClass} maxLength={60} placeholder="Recoverly AI Assistant" />
                </Field>
                <Field label="Assistant avatar URL" hint="Optional image; leave blank to use the sparkle avatar.">
                  <input value={form.aiAvatar} onChange={(e) => set("aiAvatar", e.target.value)} className={inputClass} maxLength={300} placeholder="https://… or /brand/recoverly-mark.png" />
                </Field>
                <Field label="Model override" hint="Optional. Overrides CHAT_AI_MODEL when an LLM provider key is configured.">
                  <input value={form.aiModel} onChange={(e) => set("aiModel", e.target.value)} className={inputClass} maxLength={80} placeholder="gpt-4o-mini (or leave blank)" />
                </Field>
              </div>
              <Field label="Tone & style instructions" hint="Plain-language guidance for how the AI should sound. Safety rules (no guaranteed returns, no admin references) are always enforced.">
                <textarea value={form.aiTone} onChange={(e) => set("aiTone", e.target.value)} className={textareaClass} rows={4} maxLength={2000} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Auto-handoff after" hint="Number of unanswered questions before the chat moves to a human agent (1–6).">
                  <select value={form.autoHandoffAfter} onChange={(e) => set("autoHandoffAfter", Math.max(1, Math.min(6, Number(e.target.value) || 2)))} className={selectClass}>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "question" : "questions"}
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="flex flex-col justify-end">
                  <SwitchRow label="Allow visitors to request a human" checked={form.handoffEnabled} onChange={(v) => set("handoffEnabled", v)} />
                </div>
              </div>
              <SwitchRow label="Ask for email & name in chat" hint="Lets visitors leave contact details so the team can follow up." checked={form.collectEmail} onChange={(v) => set("collectEmail", v)} />
            </div>
          </SectionCard>

          {/* Typing */}
          <SectionCard title="Typing indicators" description="Choose which typing indicators visitors and agents can see." icon={Smile}>
            <div className="grid gap-2 sm:grid-cols-3">
              <SwitchRow label="Visitor is typing" hint="Agents see when the visitor is typing." checked={form.showTypingVisitor} onChange={(v) => set("showTypingVisitor", v)} />
              <SwitchRow label="Agent is typing" hint="Visitors see when a human agent is typing." checked={form.showTypingAgent} onChange={(v) => set("showTypingAgent", v)} />
              <SwitchRow label="AI is typing" hint="Visitors see an animated “AI is thinking” indicator." checked={form.showAiTyping} onChange={(v) => set("showAiTyping", v)} />
            </div>
          </SectionCard>

          {/* Notifications */}
          <SectionCard title="Team alerts & push notifications" description="Controls which events alert agents in the agent workspace and via background push." icon={BellRing}>
            <div className="grid gap-2 sm:grid-cols-2">
              <SwitchRow label="New visitor alerts" hint="Alert agents when someone new lands on the site." checked={form.notifyNewVisitor} onChange={(v) => set("notifyNewVisitor", v)} />
              <SwitchRow label="Page navigation alerts" hint="Notify when a tracked visitor moves to another page." checked={form.notifyNavigation} onChange={(v) => set("notifyNavigation", v)} />
              <SwitchRow label="New message alerts" hint="Alert the team when visitors send messages or the AI hands off." checked={form.notifyMessages} onChange={(v) => set("notifyMessages", v)} />
              <SwitchRow label="Sound alerts" hint="Allow a short chime in the agent workspace." checked={form.soundEnabled} onChange={(v) => set("soundEnabled", v)} />
              <SwitchRow label="Background push (PWA)" hint="Master switch for Web Push to installed agent apps and browsers." checked={form.pushEnabled} onChange={(v) => set("pushEnabled", v)} />
            </div>
          </SectionCard>
        </div>

        {/* Right column: preview + save */}
        <div className="space-y-4">
          <div className="xl:sticky xl:top-4 xl:space-y-4">
            <SectionCard title="Live preview" description="Approximate look of the visitor widget." icon={Palette}>
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#04130f] p-3" style={previewVars}>
                <div className="rcw-panel w-full max-w-[300px] overflow-hidden rounded-[22px] border border-white/10 bg-[#04130f] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)]">
                  <div
                    className="flex items-center gap-2.5 px-3.5 pb-3 pt-3.5"
                    style={{
                      background: "radial-gradient(90% 140% at 0% 0%, color-mix(in srgb, var(--rc-accent) 28%, transparent), transparent 62%), radial-gradient(80% 120% at 100% 0%, color-mix(in srgb, var(--rc-accent-2) 18%, transparent), transparent 60%)",
                    }}
                  >
                    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={form.icon || "/brand/recoverly-mark.png"} alt="" className="h-5 w-5 rounded object-contain" />
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#082821] bg-[var(--rc-accent)]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-bold text-white">{form.widgetName || "Support"}</p>
                      <p className="truncate text-[10px] text-slate-300/70">{form.tagline || "AI + human support"}</p>
                    </div>
                  </div>
                  <div className="rcw-pattern space-y-2.5 px-3 py-3">
                    <div className="flex items-end gap-1.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[var(--rc-accent)]">
                        <Sparkles className="h-3 w-3" />
                      </span>
                      <div className="max-w-[82%] rounded-2xl rounded-bl-md border border-white/[0.07] bg-[#0b211b] px-3 py-2 text-[11px] leading-relaxed text-slate-100">
                        {renderCopy(form.welcomeMessage || `Hi! I'm {ai_name}. How can I help?`, form)}
                      </div>
                    </div>
                    {form.aiEnabled ? (
                      <div className="flex items-end gap-1.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[var(--rc-accent)]">
                          <Sparkles className="h-3 w-3" />
                        </span>
                        <div className="max-w-[82%] rounded-2xl rounded-bl-md border border-white/[0.07] bg-[#0b211b] px-3 py-2 text-[11px] leading-relaxed text-slate-100">
                          {renderCopy(form.aiGreeting || "Hello! How can I help today?", form)}
                        </div>
                      </div>
                    ) : null}
                    <div className="flex justify-end">
                      <div className="max-w-[78%] rounded-2xl rounded-br-md bg-[linear-gradient(135deg,var(--rc-accent),var(--rc-accent-2))] px-3 py-2 text-[11px] font-medium leading-relaxed text-[#02130f]">How do deposits work?</div>
                    </div>
                    {quickPreview.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {quickPreview.map((q, i) => (
                          <span key={i} className="rounded-full border border-[var(--rc-accent)]/30 bg-[var(--rc-accent)]/[0.08] px-2.5 py-1 text-[9.5px] font-medium text-emerald-50/90">
                            {q.label}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1.5 border-t border-white/[0.07] px-3 py-2.5">
                    <div className="h-8 flex-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 text-[10px] leading-8 text-slate-500">Type your message…</div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--rc-accent)] text-[#03110f]">
                      <Zap className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
                <div className={`flex w-full items-center ${form.position === "left" ? "justify-start" : "justify-end"} gap-2 px-2`}>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--rc-accent),var(--rc-accent-2))] text-[#03110f] shadow-lg">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  {form.showLauncherText ? <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10.5px] font-bold text-white">{form.launcherText || "Chat with us"}</span> : null}
                </div>
              </div>
            </SectionCard>

            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold ${settings.aiProviderConfigured ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : "border-white/10 bg-white/[0.04] text-slate-300"}`}>
                  {settings.aiProviderConfigured ? <CheckCircle2 className="h-3 w-3" /> : <Info className="h-3 w-3" />}
                  {settings.aiProviderConfigured ? "LLM provider connected" : "Built-in AI engine"}
                </span>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold ${settings.pushReady ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : "border-amber-400/30 bg-amber-400/10 text-amber-300"}`}>
                  {settings.pushReady ? <CheckCircle2 className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                  {settings.pushReady ? "Push keys ready" : "Push keys generate on first use"}
                </span>
              </div>
              <p className="text-[10.5px] leading-relaxed text-slate-500">
                {settings.aiProviderConfigured
                  ? "An OpenAI-compatible key is configured. The AI uses it for natural replies and falls back to the built-in knowledge engine if the provider is unavailable."
                  : "No LLM key is configured, so replies come from the built-in knowledge engine grounded in your knowledge base and live platform data. Add CHAT_AI_API_KEY (or OPENAI_API_KEY) to enable natural-language replies."}
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm(initial)}
                  disabled={!dirty || saving}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 text-[12px] font-bold text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={() => void save()}
                  disabled={!dirty || saving}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 text-[12.5px] font-bold text-[#03110f] transition hover:bg-emerald-300 disabled:opacity-40"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {saving ? "Saving…" : dirty ? "Save changes" : "All changes saved"}
                </button>
              </div>
              {dirty ? (
                <p className="mt-2 flex items-center gap-1.5 text-[10.5px] font-semibold text-amber-300">
                  <Wand2 className="h-3 w-3" /> You have unsaved changes.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
