"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCheck,
  ChevronDown,
  Globe,
  Headset,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Search,
  Send,
  Smile,
  Sparkles,
  X,
} from "lucide-react";
import { LANGUAGES, isRtlLanguage } from "@/lib/languages";
import { isChatVisibleOnPath } from "@/lib/chat/pages";
import { normalizeChatLanguage } from "@/lib/chat/translate";
import type { ChatWidgetBoot, QuickReply } from "@/lib/chat/settings";
import type { VisitorMessageView } from "@/lib/chat/service";

type ConversationState = {
  id: number;
  publicId: string;
  status: string;
  language: string;
  assignedAgentName: string;
  aiEnabled: boolean;
  handoffRequested: boolean;
};

type VisitorState = { id: string; name: string; email: string; language: string; userId: number | null };

const STORE_VISITOR = "rc_chat_visitor_id";
const STORE_LANG = "rc_chat_lang";
const SESSION_VISIT = "rc_chat_visit_id";

const UI_EN: Record<string, string> = {
  launcher: "Chat with us",
  taglineAI: "AI assistant · Online",
  taglineHuman: "Support specialist · Online",
  taglineWaiting: "Connecting you to a specialist…",
  taglineClosed: "Chat closed · Send a message to reopen",
  taglineOffline: "Leave a message · We'll reply here",
  addEmail: "Add your email so we can follow up",
  namePlaceholder: "Your name",
  emailPlaceholder: "you@example.com",
  save: "Save",
  talkHuman: "Talk to a human agent",
  waitingBanner: "You're in the queue — a specialist will join shortly.",
  aiTyping: "{name} is typing…",
  supportTyping: "{name} is typing…",
  inputPlaceholder: "Type your message…",
  reopenPlaceholder: "Send a message to reopen this chat…",
  send: "Send",
  poweredBy: "Secure chat · Messages auto-translated",
  translated: "Translated",
  aiBadge: "AI",
  supportBadge: "Support",
  languageTitle: "Choose your language",
  languageHint: "Replies from our team are translated into your language automatically.",
  searchLanguage: "Search language…",
  connecting: "Connecting…",
  retry: "Retry",
  close: "Close",
  chooseLanguage: "Language",
  emailSaved: "Thanks! We'll keep you posted.",
  errorGeneric: "Something went wrong. Please try again.",
  welcome: "Welcome",
  online: "Online",
};

const EMOJIS = ["😊", "👍", "🙏", "❤️", "✅", "🎉", "🤔", "😢", "💰", "🔒", "🚀", "👋"];

function uuid(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  } catch {
    /* ignore */
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function readStore(store: Storage | undefined, key: string): string {
  try {
    return store?.getItem(key) || "";
  } catch {
    return "";
  }
}

function writeStore(store: Storage | undefined, key: string, value: string): void {
  try {
    store?.setItem(key, value);
  } catch {
    /* ignore */
  }
}

function maxMessageId(list: VisitorMessageView[], current = 0): number {
  let max = current;
  for (const m of list) if (typeof m.id === "number" && m.id > max) max = m.id;
  return max;
}

function mergeUnique(prev: VisitorMessageView[], incoming: VisitorMessageView[]): VisitorMessageView[] {
  if (!incoming.length) return prev;
  const seen = new Set(prev.map((m) => `${m.id}:${m.publicId}`));
  const ids = new Set(prev.map((m) => m.id));
  const pub = new Set(prev.map((m) => m.publicId));
  const out = [...prev];
  for (const m of incoming) {
    if (ids.has(m.id) || pub.has(m.publicId) || seen.has(`${m.id}:${m.publicId}`)) continue;
    out.push(m);
  }
  return out;
}

function safeHref(href: string): string {
  const h = (href || "").trim();
  if (h.startsWith("/") && !h.startsWith("//") && !h.startsWith("/admin") && !h.startsWith("/agent") && !h.startsWith("/api")) return h;
  if (h.startsWith("mailto:")) return h;
  return "";
}

function renderRichText(text: string) {
  const parts = (text || "").split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const lines = part.split("\n");
    return lines.map((line, j) => (
      <span key={`${i}-${j}`}>
        {line}
        {j < lines.length - 1 ? <br /> : null}
      </span>
    ));
  });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

export type EmbedWidgetConfig = {
  siteKey: string;
  siteName?: string;
  initialPage?: string;
  initialTitle?: string;
  initialReferrer?: string;
};

export function LiveChatWidget({ config, embed }: { config: ChatWidgetBoot; embed?: EmbedWidgetConfig }) {
  const isEmbed = Boolean(embed);
  const siteKey = embed?.siteKey || "";
  const pathname = usePathname() || "/";
  const [embedPage, setEmbedPage] = useState(embed?.initialPage || "/");
  const embedTitleRef = useRef(embed?.initialTitle || "");
  const embedReferrerRef = useRef(embed?.initialReferrer || "");
  // On connected websites the host page path is passed in by the loader script; storage is
  // namespaced per site so two connected websites never share a visitor identity.
  const routePath = isEmbed ? embedPage : pathname;
  const storeKey = (k: string) => (siteKey ? `${k}:${siteKey}` : k);
  const kVisitor = storeKey(STORE_VISITOR);
  const kVisit = storeKey(SESSION_VISIT);
  const kLang = storeKey(STORE_LANG);
  const [cfg, setCfg] = useState<ChatWidgetBoot>(config);
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;

  const [visitorId, setVisitorId] = useState("");
  const [visitId, setVisitId] = useState("");
  const [lang, setLang] = useState("en");
  const langRef = useRef("en");
  const [ui, setUi] = useState<Record<string, string>>({});
  const [visitor, setVisitor] = useState<VisitorState>({ id: "", name: "", email: "", language: "en", userId: null });
  const visitorRef = useRef(visitor);
  visitorRef.current = visitor;

  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);
  const [initError, setInitError] = useState("");
  const [conv, setConv] = useState<ConversationState | null>(null);
  const convRef = useRef<ConversationState | null>(null);
  const [messages, setMessages] = useState<VisitorMessageView[]>([]);
  const messagesRef = useRef<VisitorMessageView[]>([]);
  messagesRef.current = messages;
  const lastIdRef = useRef(0);

  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const [unread, setUnread] = useState(0);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [agentTyping, setAgentTyping] = useState(false);
  const [handoffBusy, setHandoffBusy] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [langQuery, setLangQuery] = useState("");
  const [langBusy, setLangBusy] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [sendError, setSendError] = useState("");
  const [emailName, setEmailName] = useState("");
  const [emailValue, setEmailValue] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailBarOpen, setEmailBarOpen] = useState(true);
  const [emailNote, setEmailNote] = useState("");

  const pathRef = useRef(routePath);
  pathRef.current = routePath;
  const initializingRef = useRef(false);
  const bootedRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const typingThrottleRef = useRef(0);
  const typingStopRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollBusyRef = useRef(false);

  const visible = cfg.enabled && (isEmbed ? true : isChatVisibleOnPath(routePath, cfg));
  const visibleRef = useRef(visible);
  visibleRef.current = visible;
  const isApp = !isEmbed && (routePath === "/app" || routePath.startsWith("/app/"));
  const rtl = isRtlLanguage(lang);

  const t = useCallback(
    (key: string, vars?: Record<string, string>) => {
      let text = ui[key] || UI_EN[key] || key;
      if (vars) for (const [k, v] of Object.entries(vars)) text = text.replace(new RegExp(`\\{${k}\\}`, "g"), v);
      return text;
    },
    [ui],
  );

  // ── Initial language, visitor id, visit id ────────────────────────────────────────────
  useEffect(() => {
    const storedVisitor = readStore(window.localStorage, kVisitor);
    const vid = storedVisitor || uuid();
    if (!storedVisitor) writeStore(window.localStorage, kVisitor, vid);
    setVisitorId(vid);
    const storedLang = readStore(window.localStorage, kLang);
    const initialLang = storedLang ? normalizeChatLanguage(storedLang) : normalizeChatLanguage(navigator.language || "en");
    setLang(initialLang);
    langRef.current = initialLang;
    setVisitor((v) => ({ ...v, id: vid, language: initialLang }));
    const storedVisit = readStore(window.sessionStorage, kVisit);
    if (storedVisit) setVisitId(storedVisit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── UI micro-copy translation (cached locally per language) ───────────────────────────
  useEffect(() => {
    if (!lang || lang === "en") {
      setUi({});
      return;
    }
    const cacheKey = `rc_chat_ui_${lang}`;
    const cached = readStore(window.localStorage, cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as Record<string, string>;
        if (parsed && typeof parsed === "object") {
          setUi(parsed);
          return;
        }
      } catch {
        /* re-fetch */
      }
    }
    let cancelled = false;
    const keys = Object.keys(UI_EN);
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tl: lang, texts: keys.map((k) => UI_EN[k]) }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { translations?: string[] } | null) => {
        if (cancelled || !data?.translations) return;
        const next: Record<string, string> = {};
        keys.forEach((k, i) => {
          const tr = data.translations?.[i];
          next[k] = tr && tr.trim() ? tr : UI_EN[k];
        });
        setUi(next);
        writeStore(window.localStorage, cacheKey, JSON.stringify(next));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [lang]);

  // ── Session bootstrap ─────────────────────────────────────────────────────────────────
  const initChat = useCallback(async () => {
    if (initializingRef.current) return;
    const vid = visitorRef.current.id || readStore(window.localStorage, kVisitor);
    if (!vid) return;
    initializingRef.current = true;
    setInitError("");
    try {
      const res = await fetch("/api/chat/widget/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          visitorId: vid,
          visitId: readStore(window.sessionStorage, kVisit),
          siteKey: siteKey || undefined,
          page: pathRef.current,
          title: isEmbed ? embedTitleRef.current : document.title,
          referrer: isEmbed ? embedReferrerRef.current : document.referrer,
          language: langRef.current,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
          screen: `${window.screen.width}x${window.screen.height}`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "session");
      writeStore(window.localStorage, kVisitor, data.visitor.id);
      writeStore(window.sessionStorage, kVisit, data.visitId);
      writeStore(window.localStorage, kLang, data.visitor.language || langRef.current);
      setVisitId(data.visitId);
      const bootLang = normalizeChatLanguage(data.visitor.language || langRef.current);
      setLang(bootLang);
      langRef.current = bootLang;
      setVisitor({ id: data.visitor.id, name: data.visitor.name || "", email: data.visitor.email || "", language: bootLang, userId: data.visitor.userId ?? null });
      const nextCfg: ChatWidgetBoot = { ...cfgRef.current, ...data.config };
      setCfg(nextCfg);
      cfgRef.current = nextCfg;
      setConv(data.conversation);
      convRef.current = data.conversation;
      const msgs: VisitorMessageView[] = Array.isArray(data.messages) ? data.messages : [];
      setMessages(msgs);
      messagesRef.current = msgs;
      lastIdRef.current = maxMessageId(msgs, 0);
      setAgentTyping(Boolean(data.agentTyping));
      const initialUnread = msgs.filter((m) => m.senderType !== "visitor" && !m.readAt && m.kind !== "welcome").length;
      setUnread(initialUnread);
      setReady(true);
      readyRef.current = true;
      bootedRef.current = true;
    } catch {
      setInitError("init");
    } finally {
      initializingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (bootedRef.current || initializingRef.current) return;
    if (!visitorRef.current.id) return;
    void initChat();
  }, [visible, visitorId, initChat]);

  // ── Page navigation tracking + heartbeat ──────────────────────────────────────────────
  const sendTrack = useCallback(
    (page: string) => {
      const vid = visitorRef.current.id;
      if (!vid || !readyRef.current) return;
      fetch("/api/chat/widget/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId: vid,
          visitId: readStore(window.sessionStorage, kVisit),
          page,
          title: isEmbed ? embedTitleRef.current : document.title,
        }),
      }).catch(() => {});
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    if (!ready || !visible) return;
    const timer = setTimeout(() => sendTrack(routePath), 320);
    return () => clearTimeout(timer);
  }, [routePath, ready, visible, sendTrack]);

  useEffect(() => {
    if (!ready || !visible) return;
    const beat = () => {
      if (document.visibilityState !== "visible") return;
      const vid = visitorRef.current.id;
      if (!vid) return;
      fetch("/api/chat/widget/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: vid, visitId: readStore(window.sessionStorage, kVisit) }),
      }).catch(() => {});
    };
    const id = setInterval(beat, 12_000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") sendTrack(pathRef.current);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ready, visible, sendTrack]);

  // ── Message polling ───────────────────────────────────────────────────────────────────
  const pollNow = useCallback(async () => {
    const vid = visitorRef.current.id;
    const c = convRef.current;
    if (!vid || !c || pollBusyRef.current) return;
    pollBusyRef.current = true;
    try {
      const res = await fetch("/api/chat/widget/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          visitorId: vid,
          conversationId: c.publicId,
          afterId: lastIdRef.current,
          markRead: openRef.current,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) return;
      if (data.config) {
        const pc = data.config as Partial<ChatWidgetBoot>;
        setCfg((prev) => {
          const next: ChatWidgetBoot = {
            ...prev,
            enabled: pc.enabled ?? prev.enabled,
            showTypingAgent: pc.showTypingAgent ?? prev.showTypingAgent,
            showAiTyping: pc.showAiTyping ?? prev.showAiTyping,
            handoffEnabled: pc.handoffEnabled ?? prev.handoffEnabled,
            collectEmail: pc.collectEmail ?? prev.collectEmail,
            accent: pc.accent ?? prev.accent,
            accent2: pc.accent2 ?? prev.accent2,
            aiName: pc.aiName ?? prev.aiName,
            aiEnabled: pc.aiEnabled ?? prev.aiEnabled,
          };
          cfgRef.current = next;
          return next;
        });
      }
      if (data.conversation) {
        setConv((prev) => {
          const same = prev && JSON.stringify(prev) === JSON.stringify(data.conversation);
          if (same) return prev;
          convRef.current = data.conversation;
          return data.conversation;
        });
      }
      if (typeof data.agentTyping === "boolean") setAgentTyping(data.agentTyping);
      const incoming: VisitorMessageView[] = Array.isArray(data.messages) ? data.messages : [];
      if (incoming.length) {
        const isOpen = openRef.current;
        const newUnread = incoming.filter((m) => m.senderType !== "visitor" && m.kind !== "welcome" && !m.readAt).length;
        if (!isOpen && newUnread > 0) setUnread((u) => u + newUnread);
        const marked = isOpen ? incoming.map((m) => (m.senderType !== "visitor" && !m.readAt ? { ...m, readAt: new Date().toISOString() } : m)) : incoming;
        setMessages((prev) => {
          const merged = mergeUnique(prev, marked);
          messagesRef.current = merged;
          return merged;
        });
        lastIdRef.current = maxMessageId(marked, lastIdRef.current);
      }
    } catch {
      /* keep trying on the next tick */
    } finally {
      pollBusyRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!ready || !visible) return;
    const interval = open ? 2500 : 6500;
    const id = setInterval(() => void pollNow(), interval);
    return () => clearInterval(id);
  }, [ready, visible, open, pollNow]);

  // Scroll to newest message.
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 60);
    return () => clearTimeout(timer);
  }, [messages.length, open, aiThinking, agentTyping]);

  // Focus composer when opening.
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      if (window.innerWidth >= 640) inputRef.current?.focus();
    }, 260);
    return () => clearTimeout(timer);
  }, [open]);

  const openChat = useCallback(() => {
    setOpen(true);
    openRef.current = true;
    setUnread(0);
    setPickerOpen(false);
    setSendError("");
    setMessages((prev) => prev.map((m) => (m.senderType !== "visitor" && !m.readAt ? { ...m, readAt: new Date().toISOString() } : m)));
    setTimeout(() => void pollNow(), 120);
  }, [pollNow]);

  const closeChat = useCallback(() => {
    setOpen(false);
    openRef.current = false;
    setPickerOpen(false);
    setEmojiOpen(false);
    if (typingStopRef.current) clearTimeout(typingStopRef.current);
  }, []);

  // ── Embedded mode: keep the loader script on the host website in sync ────────────────────
  useEffect(() => {
    if (!isEmbed) return;
    try {
      window.parent?.postMessage(
        {
          source: "recoverly-chat",
          type: "state",
          open,
          position: cfg.position,
          launcherText: cfg.showLauncherText,
          unread,
        },
        "*",
      );
    } catch {
      /* ignore */
    }
  }, [isEmbed, open, cfg.position, cfg.showLauncherText, unread]);

  useEffect(() => {
    if (!isEmbed) return;
    const onHostMessage = (event: MessageEvent) => {
      const data = event.data as { source?: string; type?: string; page?: string; title?: string } | null;
      if (!data || data.source !== "recoverly-chat-host") return;
      if (data.type === "open") openChat();
      else if (data.type === "close") closeChat();
      else if (data.type === "navigate") {
        if (typeof data.title === "string") embedTitleRef.current = data.title.slice(0, 200);
        const nextPage = typeof data.page === "string" && data.page ? data.page.slice(0, 500) : "/";
        setEmbedPage((prev) => (prev === nextPage ? prev : nextPage));
      }
    };
    window.addEventListener("message", onHostMessage);
    return () => window.removeEventListener("message", onHostMessage);
  }, [isEmbed, openChat, closeChat]);

  // ── Sending ───────────────────────────────────────────────────────────────────────────
  const notifyVisitorTyping = useCallback((typing: boolean) => {
    const vid = visitorRef.current.id;
    if (!vid) return;
    fetch("/api/chat/widget/typing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId: vid, typing }),
    }).catch(() => {});
  }, []);

  const onInputChange = (value: string) => {
    setInput(value);
    setSendError("");
    const now = Date.now();
    if (value.trim() && now - typingThrottleRef.current > 2400) {
      typingThrottleRef.current = now;
      notifyVisitorTyping(true);
    }
    if (typingStopRef.current) clearTimeout(typingStopRef.current);
    typingStopRef.current = setTimeout(() => {
      notifyVisitorTyping(false);
      typingThrottleRef.current = 0;
    }, 2300);
  };

  const autoGrow = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(112, el.scrollHeight)}px`;
  };

  const sendMessage = useCallback(
    async (override?: string) => {
      const text = (override ?? input).trim();
      const c = convRef.current;
      const vid = visitorRef.current.id;
      if (!text || sending || !c || !vid) return;
      const clientId = uuid();
      const temp: VisitorMessageView = {
        id: -Date.now(),
        publicId: `temp-${clientId}`,
        senderType: "visitor",
        senderName: visitorRef.current.name || "You",
        text,
        language: langRef.current,
        translated: false,
        kind: "text",
        clientId,
        meta: {},
        createdAt: new Date().toISOString(),
        readAt: null,
      };
      setMessages((prev) => [...prev, temp]);
      setInput("");
      setEmojiOpen(false);
      setSendError("");
      setSending(true);
      setAiThinking(Boolean(c.aiEnabled && cfgRef.current.aiEnabled && c.status === "ai" && !c.assignedAgentName));
      if (typingStopRef.current) clearTimeout(typingStopRef.current);
      typingThrottleRef.current = 0;
      notifyVisitorTyping(false);
      if (inputRef.current) inputRef.current.style.height = "auto";
      try {
        const res = await fetch("/api/chat/widget/message", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ visitorId: vid, conversationId: c.publicId, text, clientId, language: langRef.current }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "send");
        const confirmed: VisitorMessageView | undefined = data.visitorMessage;
        const aiMsg: VisitorMessageView | undefined = data.aiMessage;
        setMessages((prev) => {
          const withoutTemp = prev.filter((m) => m.publicId !== temp.publicId);
          const next = [...withoutTemp];
          if (confirmed) next.push(confirmed);
          if (aiMsg) next.push(aiMsg);
          messagesRef.current = next;
          return next;
        });
        lastIdRef.current = maxMessageId([confirmed, aiMsg].filter(Boolean) as VisitorMessageView[], lastIdRef.current);
        if (data.conversation) {
          setConv(data.conversation);
          convRef.current = data.conversation;
        }
        if (typeof data.agentTyping === "boolean") setAgentTyping(data.agentTyping);
        if (data.conversation?.status === "waiting") {
          // Fetch the translated handoff notice right away.
          setTimeout(() => void pollNow(), 250);
        }
      } catch (err) {
        setMessages((prev) => prev.filter((m) => m.publicId !== temp.publicId));
        setInput(text);
        setSendError(err instanceof Error && err.message && err.message !== "send" ? err.message : UI_EN.errorGeneric);
      } finally {
        setSending(false);
        setAiThinking(false);
      }
    },
    [input, sending, notifyVisitorTyping, pollNow],
  );

  const requestHuman = useCallback(async () => {
    const c = convRef.current;
    const vid = visitorRef.current.id;
    if (!c || !vid || handoffBusy) return;
    setHandoffBusy(true);
    setSendError("");
    try {
      const res = await fetch("/api/chat/widget/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: vid, conversationId: c.publicId, reason: "visitor_requested" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "handoff");
      if (data.systemMessage) {
        setMessages((prev) => {
          const next = mergeUnique(prev, [data.systemMessage]);
          messagesRef.current = next;
          return next;
        });
        lastIdRef.current = maxMessageId([data.systemMessage], lastIdRef.current);
      }
      if (data.conversation) {
        setConv(data.conversation);
        convRef.current = data.conversation;
      }
      setAgentTyping(false);
    } catch (err) {
      setSendError(err instanceof Error && err.message !== "handoff" ? err.message : UI_EN.errorGeneric);
    } finally {
      setHandoffBusy(false);
    }
  }, [handoffBusy]);

  const changeLanguage = useCallback(async (code: string) => {
    const next = normalizeChatLanguage(code);
    setPickerOpen(false);
    setLangQuery("");
    if (next === langRef.current) return;
    setLang(next);
    langRef.current = next;
    writeStore(window.localStorage, kLang, next);
    setVisitor((v) => ({ ...v, language: next }));
    const c = convRef.current;
    const vid = visitorRef.current.id;
    if (!c || !vid || !readyRef.current) return;
    setLangBusy(true);
    try {
      const res = await fetch("/api/chat/widget/language", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: vid, conversationId: c.publicId, language: next }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
          messagesRef.current = data.messages;
          lastIdRef.current = maxMessageId(data.messages, 0);
        }
        if (data.conversation) {
          setConv(data.conversation);
          convRef.current = data.conversation;
        }
      }
    } catch {
      /* the next message will carry the new language */
    } finally {
      setLangBusy(false);
    }
  }, []);

  const saveProfile = useCallback(async () => {
    const vid = visitorRef.current.id;
    const email = emailValue.trim().toLowerCase();
    if (!vid || !email) return;
    setEmailBusy(true);
    setEmailNote("");
    try {
      const res = await fetch("/api/chat/widget/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: vid, name: emailName.trim(), email }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "profile");
      setVisitor((v) => ({ ...v, name: data.visitor.name || v.name, email: data.visitor.email || email }));
      setEmailNote(UI_EN.emailSaved);
      setTimeout(() => setEmailBarOpen(false), 900);
    } catch {
      setEmailNote(UI_EN.errorGeneric);
    } finally {
      setEmailBusy(false);
    }
  }, [emailName, emailValue]);

  const currentLanguage = useMemo(() => LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0], [lang]);
  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter((l) => l.native.toLowerCase().includes(q) || l.name.toLowerCase().includes(q) || l.code.toLowerCase().includes(q));
  }, [langQuery]);

  // Unread/title indicator while the widget is closed (built-in pages only — inside an embed
  // iframe the host page title belongs to the connected website).
  useEffect(() => {
    if (isEmbed || typeof document === "undefined") return;
    if (!open && unread > 0) document.title = `(${unread}) ${document.title.replace(/^\(\d+\)\s*/, "")}`;
    return () => {
      document.title = document.title.replace(/^\(\d+\)\s*/, "");
    };
  }, [open, unread, isEmbed]);

  if (!visible) return null;

  const vars = { "--rc-accent": cfg.accent, "--rc-accent-2": cfg.accent2 } as React.CSSProperties;
  const positionClass = cfg.position === "left" ? "left-4 sm:left-6 items-start" : "right-4 sm:right-6 items-end";
  const launcherBottom = isApp ? "bottom-[92px] sm:bottom-6" : "bottom-5 sm:bottom-6";
  const panelBottom = isApp ? 92 : 16;
  const panelHeight = `min(680px, calc(100dvh - ${isApp ? 112 : 32}px))`;

  const lastMessage = messages[messages.length - 1];
  const lastIsAi = lastMessage && (lastMessage.senderType === "ai" || lastMessage.senderType === "system");
  const quickReplies: QuickReply[] = (() => {
    if (!lastMessage || !lastIsAi) return [];
    if (lastMessage.kind === "welcome") return cfg.quickReplies.slice(0, 4);
    const metaQ = (lastMessage.meta as { quickReplies?: unknown })?.quickReplies;
    if (Array.isArray(metaQ)) return metaQ.filter((q): q is string => typeof q === "string" && q.trim().length > 0).slice(0, 4).map((q) => ({ label: q, message: q }));
    return [];
  })();
  const showQuickReplies = Boolean(ready && conv && conv.status !== "waiting" && conv.status !== "closed" && quickReplies.length && !sending && !aiThinking);
  const canHandoff = Boolean(ready && conv && cfg.handoffEnabled && conv.status !== "assigned" && conv.status !== "waiting" && !conv.assignedAgentName && conv.status !== "closed");
  const statusLine =
    conv?.status === "assigned"
      ? `${conv.assignedAgentName || t("supportBadge")} · ${t("online")}`
      : conv?.status === "waiting"
        ? t("taglineWaiting")
        : conv?.status === "closed"
          ? t("taglineClosed")
          : cfg.aiEnabled
            ? t("taglineAI")
            : t("taglineOffline");
  const showTyping = Boolean(open && (agentTyping && cfg.showTypingAgent ? true : aiThinking && cfg.showAiTyping));
  const typingLabel = agentTyping && cfg.showTypingAgent ? t("supportTyping", { name: conv?.assignedAgentName || t("supportBadge") }) : t("aiTyping", { name: cfg.aiName });
  const showEmailBar = Boolean(cfg.collectEmail && ready && !visitor.email && emailBarOpen && !initError);
  const canSend = Boolean(input.trim() && ready && conv && !sending);
  const composerPlaceholder = conv?.status === "closed" ? t("reopenPlaceholder") : conv?.status === "assigned" ? `${t("inputPlaceholder")}` : t("inputPlaceholder");

  return (
    <div
      data-no-translate
      translate="no"
      dir={rtl ? "rtl" : "ltr"}
      lang={lang}
      style={vars}
      className={`rcw-root ${isEmbed ? "rcw-embed" : ""} pointer-events-none fixed inset-0 z-[85] font-sans`}
    >
      {/* Panel */}
      {open ? (
        <section
          aria-label={cfg.widgetName}
          className={`rcw-panel pointer-events-auto fixed ${cfg.position === "left" ? "left-2 sm:left-6" : "right-2 sm:right-6"} z-[86] flex w-[calc(100vw-16px)] max-w-[404px] flex-col overflow-hidden rounded-[24px] border border-white/10 bg-[#04130f] shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95),0_0_0_1px_rgba(52,240,168,0.08),0_0_60px_-24px_var(--rc-accent)]`}
          style={{ bottom: panelBottom, height: panelHeight }}
        >
          {/* Header */}
          <header className="relative shrink-0 overflow-hidden border-b border-white/[0.07] bg-[linear-gradient(135deg,rgba(8,40,33,0.98),rgba(4,19,15,0.98))] px-4 pb-3 pt-3.5">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-70"
              style={{ background: "radial-gradient(90% 140% at 0% 0%, color-mix(in srgb, var(--rc-accent) 28%, transparent), transparent 62%), radial-gradient(80% 120% at 100% 0%, color-mix(in srgb, var(--rc-accent-2) 18%, transparent), transparent 60%)" }}
            />
            <div className="relative flex items-center gap-3">
              <div className="relative shrink-0">
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] shadow-[0_8px_24px_-10px_rgba(0,0,0,0.8)]">
                  {cfg.aiAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cfg.aiAvatar} alt="" className="h-full w-full object-cover" />
                  ) : cfg.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cfg.icon} alt="" className="h-8 w-8 object-contain" />
                  ) : (
                    <MessageCircle className="h-5 w-5 text-[var(--rc-accent)]" />
                  )}
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#082821] bg-[var(--rc-accent)] shadow-[0_0_10px_var(--rc-accent)]" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-[15px] font-bold leading-tight tracking-[-0.01em] text-white">{cfg.widgetName}</h2>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11.5px] leading-tight text-emerald-100/70">
                  {conv?.status === "waiting" ? <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" /> : null}
                  {langBusy ? t("connecting") : statusLine}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                aria-label={t("chooseLanguage")}
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-2.5 text-[11.5px] font-semibold text-white/90 transition hover:border-white/25 hover:bg-white/[0.1]"
              >
                <Globe className="h-3.5 w-3.5 text-[var(--rc-accent)]" />
                <span className="max-w-[72px] truncate">{currentLanguage.flag} {currentLanguage.native}</span>
                <ChevronDown className={`h-3 w-3 opacity-70 transition ${pickerOpen ? "rotate-180" : ""}`} />
              </button>
              <button
                type="button"
                onClick={closeChat}
                aria-label={t("close")}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>
          </header>

          {/* Language picker */}
          {pickerOpen ? (
            <div className="absolute inset-x-0 top-[68px] bottom-0 z-30 flex flex-col bg-[#04130f]/[0.98] backdrop-blur-xl">
              <div className="border-b border-white/[0.06] px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-white">{t("languageTitle")}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-100/60">{t("languageHint")}</p>
                  </div>
                  <button type="button" onClick={() => setPickerOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] text-white/70 hover:text-white">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="relative mt-3">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                  <input
                    value={langQuery}
                    onChange={(e) => setLangQuery(e.target.value)}
                    placeholder={t("searchLanguage")}
                    className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.05] pl-9 pr-3 text-[13px] text-white outline-none placeholder:text-white/35 focus:border-[var(--rc-accent)]/60"
                  />
                </div>
              </div>
              <div className="rcw-scroll grid flex-1 grid-cols-2 gap-1.5 overflow-y-auto p-3">
                {filteredLanguages.map((l) => {
                  const active = l.code === lang;
                  return (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => void changeLanguage(l.code)}
                      className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                        active ? "border-[var(--rc-accent)]/60 bg-[var(--rc-accent)]/15 text-white" : "border-white/[0.06] bg-white/[0.025] text-white/80 hover:border-white/20 hover:bg-white/[0.06]"
                      }`}
                    >
                      <span className="text-base leading-none">{l.flag}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-semibold leading-tight">{l.native}</span>
                        <span className="block truncate text-[10px] leading-tight text-white/45">{l.name}</span>
                      </span>
                      {active ? <Check className="h-3.5 w-3.5 shrink-0 text-[var(--rc-accent)]" /> : null}
                    </button>
                  );
                })}
                {!filteredLanguages.length ? <p className="col-span-2 py-10 text-center text-xs text-white/45">—</p> : null}
              </div>
            </div>
          ) : null}

          {/* Email capture */}
          {showEmailBar ? (
            <div className="relative z-10 shrink-0 border-b border-white/[0.06] bg-white/[0.025] px-4 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/75">
                  <Mail className="h-3.5 w-3.5 text-[var(--rc-accent)]" /> {t("addEmail")}
                </p>
                <button type="button" onClick={() => setEmailBarOpen(false)} className="text-white/35 transition hover:text-white/80" aria-label={t("close")}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {emailNote ? (
                <p className="mt-1.5 text-[11px] text-[var(--rc-accent)]">{emailNote}</p>
              ) : (
                <div className="mt-2 flex gap-1.5">
                  <input
                    value={emailName}
                    onChange={(e) => setEmailName(e.target.value)}
                    placeholder={t("namePlaceholder")}
                    className="h-8 w-[34%] min-w-0 rounded-lg border border-white/10 bg-black/25 px-2.5 text-[11.5px] text-white outline-none placeholder:text-white/30 focus:border-[var(--rc-accent)]/50"
                  />
                  <input
                    value={emailValue}
                    onChange={(e) => setEmailValue(e.target.value)}
                    type="email"
                    inputMode="email"
                    placeholder={t("emailPlaceholder")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void saveProfile();
                    }}
                    className="h-8 min-w-0 flex-1 rounded-lg border border-white/10 bg-black/25 px-2.5 text-[11.5px] text-white outline-none placeholder:text-white/30 focus:border-[var(--rc-accent)]/50"
                  />
                  <button
                    type="button"
                    onClick={() => void saveProfile()}
                    disabled={!emailValue.trim() || emailBusy}
                    className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[var(--rc-accent)] px-2.5 text-[11.5px] font-bold text-[#03110f] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {emailBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                    {t("save")}
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {/* Messages */}
          <div className="rcw-pattern relative flex-1 overflow-y-auto px-3.5 py-4 rcw-scroll">
            {!ready && !initError ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
                  <Loader2 className="h-5 w-5 animate-spin text-[var(--rc-accent)]" />
                </span>
                <p className="text-xs text-white/60">{t("connecting")}</p>
              </div>
            ) : null}
            {initError ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-400/10 text-rose-300">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <p className="text-xs leading-relaxed text-white/65">{UI_EN.errorGeneric}</p>
                <button
                  type="button"
                  onClick={() => {
                    setInitError("");
                    void initChat();
                  }}
                  className="rounded-xl bg-[var(--rc-accent)] px-4 py-2 text-xs font-bold text-[#03110f]"
                >
                  {t("retry")}
                </button>
              </div>
            ) : null}
            {ready
              ? messages.map((m, idx) => {
                  const prev = messages[idx - 1];
                  const showDay = !prev || formatDay(prev.createdAt) !== formatDay(m.createdAt);
                  const isVisitor = m.senderType === "visitor";
                  const isSystem = m.senderType === "system";
                  const isAi = m.senderType === "ai";
                  const links = Array.isArray((m.meta as { links?: unknown })?.links)
                    ? ((m.meta as { links: { label?: string; href?: string }[] }).links || []).map((l) => ({ label: String(l.label || ""), href: safeHref(String(l.href || "")) })).filter((l) => l.href)
                    : [];
                  const translated = !isVisitor && m.translated && lang !== "en" && m.language === lang;
                  return (
                    <div key={`${m.id}-${m.publicId}`}>
                      {showDay ? (
                        <div className="my-3 flex items-center justify-center">
                          <span className="rounded-full border border-white/[0.06] bg-black/25 px-2.5 py-0.5 text-[10px] font-medium text-white/40">{formatDay(m.createdAt)}</span>
                        </div>
                      ) : null}
                      {isSystem ? (
                        <div className="my-2 flex justify-center">
                          <div className="max-w-[88%] rounded-2xl border border-amber-300/15 bg-amber-300/[0.07] px-3 py-2 text-center text-[11.5px] leading-relaxed text-amber-100/85">
                            {renderRichText(m.text)}
                          </div>
                        </div>
                      ) : (
                        <div className={`mb-2 flex ${isVisitor ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[86%] ${isVisitor ? "items-end" : "items-start"} flex flex-col`}>
                            {!isVisitor ? (
                              <div className="mb-1 flex items-center gap-1.5 px-1">
                                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--rc-accent)]/20 text-[var(--rc-accent)]">
                                  {isAi ? <Bot className="h-2.5 w-2.5" /> : <Headset className="h-2.5 w-2.5" />}
                                </span>
                                <span className="text-[10.5px] font-semibold text-white/70">{isAi ? cfg.aiName : m.senderName || t("supportBadge")}</span>
                                <span className="rounded-full border border-white/10 bg-white/[0.05] px-1.5 py-px text-[8.5px] font-bold uppercase tracking-wider text-white/45">{isAi ? t("aiBadge") : t("supportBadge")}</span>
                              </div>
                            ) : null}
                            <div
                              className={`rcw-bubble relative px-3.5 py-2.5 text-[13px] leading-[1.55] shadow-[0_10px_26px_-18px_rgba(0,0,0,0.9)] ${
                                isVisitor
                                  ? "rounded-[18px] rounded-br-[6px] bg-[linear-gradient(135deg,var(--rc-accent),var(--rc-accent-2))] font-medium text-[#02130f]"
                                  : "rounded-[18px] rounded-bl-[6px] border border-white/[0.08] bg-[#0b211c]/95 text-emerald-50/95"
                              }`}
                            >
                              <div className="whitespace-pre-wrap break-words">{renderRichText(m.text)}</div>
                              {links.length ? (
                                <div className="mt-2.5 flex flex-col gap-1.5">
                                  {links.map((l, i) =>
                                    l.href.startsWith("mailto:") ? (
                                      <a
                                        key={i}
                                        href={l.href}
                                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-[12px] font-semibold text-white transition hover:border-[var(--rc-accent)]/50 hover:bg-black/35"
                                      >
                                        <span className="truncate">{l.label}</span>
                                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--rc-accent)]" />
                                      </a>
                                    ) : (
                                      <Link
                                        key={i}
                                        href={l.href}
                                        className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-[12px] font-semibold text-white transition hover:border-[var(--rc-accent)]/50 hover:bg-black/35"
                                      >
                                        <span className="truncate">{l.label}</span>
                                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--rc-accent)]" />
                                      </Link>
                                    ),
                                  )}
                                </div>
                              ) : null}
                              <div className={`mt-1 flex items-center justify-end gap-1 text-[9.5px] leading-none ${isVisitor ? "text-[#02130f]/60" : "text-white/35"}`}>
                                {translated ? <span className="mr-auto inline-flex items-center gap-0.5"><Sparkles className="h-2.5 w-2.5" /> {t("translated")}</span> : null}
                                <span>{formatTime(m.createdAt)}</span>
                                {isVisitor ? m.publicId.startsWith("temp-") ? <Check className="h-3 w-3" /> : m.readAt ? <CheckCheck className="h-3 w-3" /> : <Check className="h-3 w-3" /> : null}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              : null}

            {ready && showTyping ? (
              <div className="mb-2 flex justify-start">
                <div className="flex items-center gap-2 rounded-[18px] rounded-bl-[6px] border border-white/[0.08] bg-[#0b211c]/95 px-3.5 py-2.5">
                  <span className="flex items-center gap-1">
                    <span className="rcw-dot h-1.5 w-1.5 rounded-full bg-[var(--rc-accent)]" />
                    <span className="rcw-dot h-1.5 w-1.5 rounded-full bg-[var(--rc-accent)]" style={{ animationDelay: "0.15s" }} />
                    <span className="rcw-dot h-1.5 w-1.5 rounded-full bg-[var(--rc-accent)]" style={{ animationDelay: "0.3s" }} />
                  </span>
                  <span className="text-[11px] text-white/55">{typingLabel}</span>
                </div>
              </div>
            ) : null}

            {ready && showQuickReplies ? (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {quickReplies.map((q, i) => (
                  <button
                    key={`${q.label}-${i}`}
                    type="button"
                    onClick={() => void sendMessage(q.message)}
                    className="rounded-full border border-[var(--rc-accent)]/30 bg-[var(--rc-accent)]/[0.08] px-3 py-1.5 text-[11.5px] font-medium text-emerald-50/90 transition hover:border-[var(--rc-accent)]/60 hover:bg-[var(--rc-accent)]/[0.16]"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            ) : null}

            <div ref={endRef} className="h-1" />
          </div>

          {/* Handoff / queue bar */}
          {ready && conv ? (
            conv.status === "waiting" ? (
              <div className="flex shrink-0 items-center justify-center gap-2 border-t border-amber-300/10 bg-amber-300/[0.06] px-4 py-2 text-[11.5px] font-medium text-amber-100/85">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-300" />
                </span>
                {t("waitingBanner")}
              </div>
            ) : canHandoff ? (
              <div className="flex shrink-0 justify-center border-t border-white/[0.05] bg-black/15 px-4 py-2">
                <button
                  type="button"
                  onClick={() => void requestHuman()}
                  disabled={handoffBusy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-[11.5px] font-semibold text-white/80 transition hover:border-[var(--rc-accent)]/50 hover:bg-[var(--rc-accent)]/10 hover:text-white disabled:opacity-50"
                >
                  {handoffBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Headset className="h-3.5 w-3.5 text-[var(--rc-accent)]" />}
                  {t("talkHuman")}
                </button>
              </div>
            ) : null
          ) : null}

          {/* Composer */}
          {ready ? (
            <div className="relative shrink-0 border-t border-white/[0.07] bg-[#061a15]/95 px-3 pb-2.5 pt-2.5">
              {sendError ? <p className="mb-1.5 px-1 text-[11px] text-rose-300">{sendError}</p> : null}
              {emojiOpen ? (
                <div className="absolute bottom-[calc(100%-4px)] left-3 right-3 z-20 flex flex-wrap gap-1 rounded-2xl border border-white/10 bg-[#0a211c] p-2 shadow-2xl">
                  {EMOJIS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => {
                        setInput((v) => `${v}${e}`);
                        setEmojiOpen(false);
                        inputRef.current?.focus();
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-lg transition hover:bg-white/10"
                    >
                      {e}
                    </button>
                  ))}
                </div>
              ) : null}
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() => setEmojiOpen((v) => !v)}
                  aria-label="Emoji"
                  className="flex h-10 w-9 shrink-0 items-center justify-center rounded-xl text-white/45 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <Smile className="h-[18px] w-[18px]" />
                </button>
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    onInputChange(e.target.value);
                    autoGrow();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void sendMessage();
                    }
                  }}
                  rows={1}
                  maxLength={4000}
                  placeholder={composerPlaceholder}
                  className="rcw-scroll max-h-[112px] min-h-[40px] flex-1 resize-none rounded-[16px] border border-white/10 bg-black/25 px-3.5 py-2.5 text-[13px] leading-[1.45] text-white outline-none placeholder:text-white/30 focus:border-[var(--rc-accent)]/55"
                />
                <button
                  type="button"
                  onClick={() => void sendMessage()}
                  disabled={!canSend}
                  aria-label={t("send")}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-[linear-gradient(135deg,var(--rc-accent),var(--rc-accent-2))] text-[#02130f] shadow-[0_10px_24px_-12px_var(--rc-accent)] transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none"
                >
                  {sending ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <Send className="h-[17px] w-[17px]" />}
                </button>
              </div>
              <p className="mt-1.5 flex items-center justify-center gap-1 text-[9.5px] text-white/30">
                <Lock className="h-2.5 w-2.5" /> {t("poweredBy")}
              </p>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Launcher */}
      {!open ? (
        <div className={`rcw-launcher-host pointer-events-none fixed ${positionClass} ${launcherBottom} z-[86] flex flex-col items-end gap-2`}>
          <div className="pointer-events-auto flex items-center gap-2">
            {cfg.showLauncherText ? (
              <button
                type="button"
                onClick={openChat}
                className={`${isEmbed ? "flex" : "hidden sm:flex"} items-center gap-2 rounded-full border border-white/10 bg-[#061a15]/95 px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_16px_40px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl transition hover:border-[var(--rc-accent)]/40`}
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--rc-accent)] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--rc-accent)]" />
                </span>
                {cfg.launcherText === "Chat with us" ? t("launcher") : cfg.launcherText}
              </button>
            ) : null}
            <button
              type="button"
              onClick={openChat}
              aria-label={cfg.launcherText || "Chat"}
              className="rcw-launcher relative flex h-[58px] w-[58px] items-center justify-center rounded-full border border-white/20 bg-[linear-gradient(140deg,var(--rc-accent),var(--rc-accent-2))] text-[#02130f] shadow-[0_18px_46px_-12px_rgba(0,0,0,0.85),0_0_34px_-6px_var(--rc-accent)] transition hover:scale-105 active:scale-95"
            >
              <span aria-hidden className="rcw-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--rc-accent)]/50" />
              {cfg.aiAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cfg.aiAvatar} alt="" className="h-full w-full rounded-full object-cover" />
              ) : (
                <MessageCircle className="h-6 w-6" strokeWidth={2.4} />
              )}
              {unread > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-[#03110f] bg-rose-500 px-1 text-[10px] font-bold text-white shadow-lg">
                  {unread > 9 ? "9+" : unread}
                </span>
              ) : (
                <span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-[#03110f] bg-emerald-300" />
              )}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
