"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BellRing,
  Download,
  Headphones,
  Loader2,
  LogOut,
  MessageSquare,
  Settings,
  ShieldCheck,
  Smartphone,
  UserRound,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import type { ChatEventRow } from "@/lib/chat/events";
import type { ConversationDetail, SyncResult, VisitorDetail } from "@/lib/chat/agent-service";
import type { AgentMessageView } from "@/lib/chat/service";
import {
  AgentConversationList,
  statusChipClasses,
  type AgentTab,
  type ConversationFilter,
  type SyncVisitor,
} from "./AgentConversationList";
import { AgentThread, type ThreadAction } from "./AgentThread";
import { AgentVisitorPanel } from "./AgentVisitorPanel";
import {
  avatarGradient,
  eventCopy,
  flagFor,
  fmtDateTime,
  fmtDurationShort,
  initials,
  isStandalone,
  languageNative,
  pageLabel,
  soundPing,
  timeAgo,
  urlBase64ToUint8Array,
} from "./agent-ui";

export type AgentInitialUser = {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  avatarUrl: string;
};

type ToastTone = "green" | "amber" | "cyan" | "violet" | "rose" | "slate";
type Toast = { id: number; tone: ToastTone; title: string; body?: string; actionLabel?: string; onAction?: () => void };
type Prefs = { new_visitor: boolean; visitor_returned: boolean; new_message: boolean; handoff: boolean; navigation: boolean; sound: boolean };
type PushState = "unknown" | "unsupported" | "default" | "loading" | "subscribed" | "denied";
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type PeriodicSyncRegistration = ServiceWorkerRegistration & {
  periodicSync?: { register: (tag: string, options: { minInterval: number }) => Promise<void> };
};

const DEFAULT_PREFS: Prefs = { new_visitor: true, visitor_returned: true, new_message: true, handoff: true, navigation: true, sound: true };
const PREFS_KEY = "rc-agent-prefs";

function showDesktopNotification(title: string, body: string, url: string, conversationId: number | null, requireInteraction = false) {
  try {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.ready
      .then((reg) =>
        reg.showNotification(title, {
          body,
          icon: "/brand/recoverly-favicon.png",
          badge: "/brand/recoverly-favicon.png",
          tag: conversationId ? `chat-${conversationId}` : "recoverly-agent",
          requireInteraction,
          data: { url, conversationId },
        }),
      )
      .catch(() => {});
  } catch {
    /* notifications may be unavailable in this context */
  }
}

function toastToneClasses(tone: ToastTone): string {
  switch (tone) {
    case "green":
      return "border-emerald-400/30 bg-[#06251c]/95 text-emerald-100";
    case "amber":
      return "border-amber-400/35 bg-[#2a1f07]/95 text-amber-100";
    case "cyan":
      return "border-cyan-400/30 bg-[#06202a]/95 text-cyan-100";
    case "violet":
      return "border-violet-400/30 bg-[#1a1230]/95 text-violet-100";
    case "rose":
      return "border-rose-400/35 bg-[#2a0d13]/95 text-rose-100";
    default:
      return "border-white/15 bg-[#0b1a17]/95 text-slate-100";
  }
}

export function AgentApp({ initialUser, embedded = false }: { initialUser: AgentInitialUser; embedded?: boolean }) {
  const isAdmin = initialUser.role === "admin";

  const [sync, setSync] = useState<SyncResult | null>(null);
  const [booted, setBooted] = useState(false);
  const [tab, setTab] = useState<AgentTab>("chats");
  const [filter, setFilter] = useState<ConversationFilter>("all");
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);
  const [detail, setDetail] = useState<ConversationDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [presence, setPresence] = useState<"online" | "away">("online");
  const [draft, setDraft] = useState("");
  const [noteMode, setNoteMode] = useState(false);
  const [sending, setSending] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [visitorPanelOpen, setVisitorPanelOpen] = useState(false);
  const [assistOpen, setAssistOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [pushState, setPushState] = useState<PushState>("unknown");
  const [pushBusy, setPushBusy] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [visitorDetail, setVisitorDetail] = useState<VisitorDetail | null>(null);
  const [visitorModalLoading, setVisitorModalLoading] = useState(false);
  const [pendingVisitor, setPendingVisitor] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);

  const eventIdRef = useRef(0);
  const bootedRef = useRef(false);
  const activeIdRef = useRef<number | null>(null);
  const tabRef = useRef<AgentTab>("chats");
  const presenceRef = useRef<"online" | "away">("online");
  const prefsRef = useRef<Prefs>(DEFAULT_PREFS);
  const soundRef = useRef(true);
  const draftRef = useRef("");
  const detailRef = useRef<ConversationDetail | null>(null);
  const noteModeRef = useRef(false);
  const sendingRef = useRef(false);
  const actionBusyRef = useRef(false);
  const syncBusyRef = useRef(false);
  const detailSeqRef = useRef(0);
  const typingActiveRef = useRef(false);
  const typingSentAtRef = useRef(0);
  const toastSeqRef = useRef(0);
  const syncRef = useRef<SyncResult | null>(null);
  const pushBusyRef = useRef(false);
  const openConversationRef = useRef<(id: number) => void>(() => {});

  const goLogin = useCallback(() => {
    window.location.href = embedded ? "/admin/login" : "/login?next=/agent";
  }, [embedded]);

  const pushToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = ++toastSeqRef.current;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 6500);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  /* ── Data loading ─────────────────────────────────────────────────────── */

  const detailOnce = useCallback(
    async (opts?: { markRead?: boolean }) => {
      const id = activeIdRef.current;
      if (!id) return;
      const seq = ++detailSeqRef.current;
      const markRead = opts?.markRead ?? (typeof document !== "undefined" && document.visibilityState === "visible");
      try {
        const res = await fetch(`/api/chat/agent/conversation?id=${id}&markRead=${markRead ? 1 : 0}`, { cache: "no-store", credentials: "same-origin" });
        if (res.status === 401) {
          goLogin();
          return;
        }
        const data = await res.json().catch(() => null);
        // Ignore stale responses (conversation switched or a newer request already landed).
        if (activeIdRef.current !== id || seq !== detailSeqRef.current) return;
        if (res.ok && data?.ok && data.detail) {
          setDetail(data.detail as ConversationDetail);
          setOffline(false);
        }
      } catch {
        setOffline(true);
      }
    },
    [goLogin],
  );

  const openConversation = useCallback(
    (id: number) => {
      if (activeIdRef.current === id) return;
      activeIdRef.current = id;
      setActiveId(id);
      setDetail(null);
      setDetailLoading(true);
      setAssistOpen(false);
      setVisitorPanelOpen(false);
      setDraft("");
      draftRef.current = "";
      setNoteMode(false);
      setSync((prev) => (prev ? { ...prev, conversations: prev.conversations.map((c) => (c.id === id ? { ...c, unreadAgentCount: 0 } : c)) } : prev));
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("chat", String(id));
        url.searchParams.delete("visitor");
        window.history.replaceState(null, "", url.toString());
      } catch {
        /* history may be unavailable */
      }
      void detailOnce({ markRead: true }).finally(() => {
        if (activeIdRef.current === id) setDetailLoading(false);
      });
    },
    [detailOnce],
  );

  const closeThread = useCallback(() => {
    activeIdRef.current = null;
    setActiveId(null);
    setDetail(null);
    setAssistOpen(false);
    setVisitorPanelOpen(false);
    setDraft("");
    draftRef.current = "";
    setNoteMode(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("chat");
      window.history.replaceState(null, "", url.toString());
    } catch {
      /* ignore */
    }
  }, []);

  const openVisitorModal = useCallback(
    async (visitorId: string) => {
      setVisitorModalLoading(true);
      setVisitorDetail(null);
      try {
        const res = await fetch(`/api/chat/agent/visitor?id=${encodeURIComponent(visitorId)}`, { cache: "no-store", credentials: "same-origin" });
        if (res.status === 401) {
          goLogin();
          return;
        }
        const data = await res.json().catch(() => null);
        if (res.ok && data?.ok && data.detail) setVisitorDetail(data.detail as VisitorDetail);
        else pushToast({ tone: "slate", title: "Visitor profile unavailable", body: data?.error || "This visitor may no longer exist." });
      } catch {
        pushToast({ tone: "rose", title: "Visitor profile unavailable", body: "Check your connection and try again." });
      } finally {
        setVisitorModalLoading(false);
      }
    },
    [goLogin, pushToast],
  );

  const handleOpenVisitor = useCallback(
    (v: SyncVisitor) => {
      if (v.conversationId) {
        openConversation(v.conversationId);
        setVisitorPanelOpen(true);
      } else {
        void openVisitorModal(v.id);
      }
    },
    [openConversation, openVisitorModal],
  );

  /* ── Event handling (alerts, sounds, desktop notifications) ───────────── */

  const handleEvents = useCallback(
    (events: ChatEventRow[]) => {
      const meId = initialUser.id;
      const hidden = typeof document !== "undefined" && document.visibilityState === "hidden";
      for (const ev of events) {
        if (ev.actor_id && Number(ev.actor_id) === meId) continue;
        const p = (ev.payload || {}) as Record<string, unknown>;
        const convId = ev.conversation_id ? Number(ev.conversation_id) : null;
        const copy = eventCopy(ev);
        const label = String(p.label || p.agentName || "Visitor");
        const preview = String(p.preview || "");
        const url = convId ? `/agent?chat=${convId}` : "/agent";
        const isOpen = convId !== null && convId === activeIdRef.current && !hidden;
        const openIt = convId ? () => openConversationRef.current(convId) : undefined;
        const now = prefsRef.current;

        if (ev.type === "new_message" && ev.actor_type === "visitor") {
          if (isOpen || !now.new_message) continue;
          pushToast({ tone: "green", title: `New message from ${label}`, body: preview || "Tap to open the chat", actionLabel: convId ? "Open chat" : undefined, onAction: openIt });
          if (soundRef.current) soundPing();
          if (hidden) showDesktopNotification(`New message from ${label}`, preview || "You have a new chat message.", url, convId);
        } else if (ev.type === "handoff_requested") {
          if (isOpen || !now.handoff) continue;
          pushToast({ tone: "amber", title: "Visitor needs an agent", body: `${label} is waiting for a human specialist`, actionLabel: convId ? "Open chat" : undefined, onAction: openIt });
          if (soundRef.current) soundPing();
          showDesktopNotification("Visitor needs an agent", `${label} is waiting for a human specialist.`, url, convId, true);
        } else if (ev.type === "new_visitor") {
          if (!now.new_visitor) continue;
          pushToast({ tone: "cyan", title: copy.title, body: copy.body });
          if (hidden) showDesktopNotification(copy.title, copy.body, url, convId);
        } else if (ev.type === "visitor_returned") {
          if (!now.visitor_returned) continue;
          pushToast({ tone: "cyan", title: copy.title, body: copy.body });
          if (hidden) showDesktopNotification(copy.title, copy.body, url, convId);
        } else if (ev.type === "new_message") {
          if (isOpen || !now.new_message) continue;
          pushToast({ tone: "violet", title: copy.title, body: copy.body, actionLabel: convId ? "Open chat" : undefined, onAction: openIt });
        } else if (ev.type === "conversation_claimed" || ev.type === "conversation_reassigned") {
          if (Number(p.agentId || 0) === meId) {
            pushToast({ tone: "violet", title: "A chat was assigned to you", body: `${label} is waiting for you`, actionLabel: convId ? "Open chat" : undefined, onAction: openIt });
            if (hidden) showDesktopNotification("A chat was assigned to you", `${label} is waiting for you.`, url, convId);
          }
        }
      }
    },
    [initialUser.id, pushToast],
  );

  const syncOnce = useCallback(async () => {
    if (syncBusyRef.current) return;
    syncBusyRef.current = true;
    try {
      const params = new URLSearchParams();
      params.set("since", String(eventIdRef.current));
      params.set("view", tabRef.current);
      if (activeIdRef.current) params.set("chat", String(activeIdRef.current));
      params.set("status", presenceRef.current);
      const res = await fetch(`/api/chat/agent/sync?${params.toString()}`, { cache: "no-store", credentials: "same-origin" });
      if (res.status === 401) {
        goLogin();
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setOffline(true);
        return;
      }
      const next = data as unknown as SyncResult;
      setSync(next);
      syncRef.current = next;
      setOffline(false);
      const maxEvent = Math.max(0, ...next.events.map((e) => Number(e.id) || 0), ...next.recentEvents.map((e) => Number(e.id) || 0));
      if (!bootedRef.current) {
        bootedRef.current = true;
        eventIdRef.current = Math.max(eventIdRef.current, maxEvent);
      } else if (next.events.length) {
        eventIdRef.current = Math.max(eventIdRef.current, maxEvent);
        handleEvents(next.events);
      }
    } catch {
      setOffline(true);
    } finally {
      syncBusyRef.current = false;
    }
  }, [goLogin, handleEvents]);

  /* ── Effects ──────────────────────────────────────────────────────────── */

  // Keep latest values available to long-lived callbacks.
  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);
  useEffect(() => {
    presenceRef.current = presence;
  }, [presence]);
  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);
  useEffect(() => {
    detailRef.current = detail;
  }, [detail]);
  useEffect(() => {
    noteModeRef.current = noteMode;
  }, [noteMode]);
  useEffect(() => {
    soundRef.current = prefs.sound && (sync?.settings.soundEnabled ?? true);
  }, [prefs.sound, sync?.settings.soundEnabled]);
  useEffect(() => {
    openConversationRef.current = openConversation;
  }, [openConversation]);

  // Boot: restore prefs, parse deep links, first sync.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (raw) {
        const merged = { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) };
        prefsRef.current = merged;
        setPrefs(merged);
      }
    } catch {
      /* ignore corrupt storage */
    }
    try {
      const sp = new URLSearchParams(window.location.search);
      const chatId = Number(sp.get("chat") || 0);
      const tabParam = sp.get("tab");
      if (tabParam === "chats" || tabParam === "visitors" || tabParam === "alerts" || (tabParam === "team" && isAdmin)) {
        tabRef.current = tabParam;
        setTab(tabParam);
      }
      const visitorParam = sp.get("visitor");
      if (visitorParam) setPendingVisitor(visitorParam);
      if (chatId) {
        activeIdRef.current = chatId;
        setActiveId(chatId);
        setDetailLoading(true);
        void detailOnce({ markRead: true }).finally(() => {
          if (activeIdRef.current === chatId) setDetailLoading(false);
        });
      }
    } catch {
      /* ignore malformed urls */
    }
    void syncOnce().finally(() => setBooted(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Foreground polling.
  useEffect(() => {
    const syncTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") void syncOnce();
    }, 4000);
    const detailTimer = window.setInterval(() => {
      if (document.visibilityState === "visible" && activeIdRef.current) void detailOnce();
    }, 2600);
    const onWake = () => {
      if (document.visibilityState === "visible") {
        void syncOnce();
        if (activeIdRef.current) void detailOnce();
      }
    };
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("online", onWake);
    return () => {
      window.clearInterval(syncTimer);
      window.clearInterval(detailTimer);
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("online", onWake);
    };
  }, [syncOnce, detailOnce]);

  // Unread count in the tab title.
  const unread = sync?.stats.unreadForMe ?? 0;
  useEffect(() => {
    if (embedded) return;
    document.title = unread > 0 ? `(${unread}) Recoverly Agent` : "Recoverly Agent";
  }, [unread, embedded]);

  // Service worker, push subscription state, install prompt, deep links from notifications.
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      setPushState("unsupported");
    } else {
      let cancelled = false;
      navigator.serviceWorker
        .register("/agent-sw.js")
        .then(async (reg) => {
          try {
            await navigator.serviceWorker.ready;
          } catch {
            /* ignore */
          }
          if (cancelled) return;
          try {
            if (typeof Notification !== "undefined") {
              if (Notification.permission === "denied") setPushState("denied");
              else if (Notification.permission === "granted") {
                const sub = await reg.pushManager.getSubscription().catch(() => null);
                setPushState(sub ? "subscribed" : "default");
              } else setPushState("default");
            } else setPushState("unsupported");
          } catch {
            setPushState("default");
          }
          try {
            const anyReg = reg as PeriodicSyncRegistration;
            if (anyReg.periodicSync) await anyReg.periodicSync.register("recoverly-agent-pulse", { minInterval: 60_000 });
          } catch {
            /* periodic background sync is optional */
          }
        })
        .catch(() => {
          if (!cancelled) setPushState("unsupported");
        });
      const onSwMessage = (ev: MessageEvent) => {
        const data = (ev.data || {}) as { type?: string; url?: string; conversationId?: number | string | null; visitorId?: string | null };
        if (data.type !== "open-chat") return;
        let cid = Number(data.conversationId || 0);
        if (!cid && data.url) {
          try {
            cid = Number(new URL(data.url, window.location.origin).searchParams.get("chat") || 0);
          } catch {
            cid = 0;
          }
        }
        if (cid) openConversationRef.current(cid);
        if (data.visitorId) setPendingVisitor(String(data.visitorId));
      };
      navigator.serviceWorker.addEventListener("message", onSwMessage);
      return () => {
        cancelled = true;
        navigator.serviceWorker.removeEventListener("message", onSwMessage);
      };
    }
  }, []);

  // Install prompt capture.
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as InstallPromptEvent);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // Resolve `?visitor=` deep links once the visitor list is loaded.
  useEffect(() => {
    if (!pendingVisitor || !sync) return;
    const visitor = sync.visitors.find((v) => v.id === pendingVisitor);
    setPendingVisitor(null);
    if (!visitor) return;
    if (visitor.conversationId) {
      openConversationRef.current(visitor.conversationId);
      setVisitorPanelOpen(true);
    } else {
      void openVisitorModal(visitor.id);
    }
  }, [pendingVisitor, sync, openVisitorModal]);

  /* ── Push notifications ───────────────────────────────────────────────── */

  const enablePush = useCallback(async () => {
    if (pushBusyRef.current) return;
    if (typeof Notification === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      setPushState("unsupported");
      pushToast({ tone: "slate", title: "Push notifications aren't supported", body: "This browser can't receive background notifications. In-app alerts and sounds still work." });
      return;
    }
    pushBusyRef.current = true;
    setPushBusy(true);
    setPushState("loading");
    try {
      const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      if (perm !== "granted") {
        setPushState(perm === "denied" ? "denied" : "default");
        pushToast({ tone: "amber", title: "Notifications are blocked", body: "Allow notifications for this site in your browser settings, then try again." });
        return;
      }
      const keyRes = await fetch("/api/chat/push/key", { cache: "no-store", credentials: "same-origin" });
      if (keyRes.status === 401) {
        goLogin();
        return;
      }
      const keyData = await keyRes.json().catch(() => null);
      if (!keyRes.ok || !keyData?.ok || !keyData.publicKey) {
        setPushState("default");
        pushToast({ tone: "rose", title: "Push is unavailable", body: keyData?.error || "Unable to prepare push notifications right now." });
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(String(keyData.publicKey)) as unknown as BufferSource,
        });
      }
      const res = await fetch("/api/chat/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ subscription: sub.toJSON(), prefs: prefsRef.current }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setPushState("default");
        pushToast({ tone: "rose", title: "Couldn't enable notifications", body: data?.error || "Please try again in a moment." });
        return;
      }
      if (data.prefs) {
        const next = { ...prefsRef.current, ...(data.prefs as Partial<Prefs>) };
        prefsRef.current = next;
        setPrefs(next);
      }
      setPushState("subscribed");
      pushToast({ tone: "green", title: "Notifications enabled", body: "You'll be alerted about new visitors, messages and agent requests — even in the background." });
    } catch {
      setPushState(typeof Notification !== "undefined" && Notification.permission === "denied" ? "denied" : "default");
      pushToast({ tone: "rose", title: "Couldn't enable notifications", body: "Your browser blocked the subscription. Check the site's notification permission and try again." });
    } finally {
      pushBusyRef.current = false;
      setPushBusy(false);
    }
  }, [goLogin, pushToast]);

  const disablePush = useCallback(async () => {
    if (pushBusyRef.current) return;
    pushBusyRef.current = true;
    setPushBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready.catch(() => null);
      const sub = reg ? await reg.pushManager.getSubscription().catch(() => null) : null;
      if (sub) {
        await fetch("/api/chat/push/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ endpoint: sub.endpoint }),
        }).catch(() => {});
        await sub.unsubscribe().catch(() => {});
      }
      setPushState(typeof Notification !== "undefined" && Notification.permission === "denied" ? "denied" : "default");
      pushToast({ tone: "slate", title: "Notifications turned off", body: "This device will no longer receive background alerts." });
    } finally {
      pushBusyRef.current = false;
      setPushBusy(false);
    }
  }, [pushToast]);

  const sendTestPush = useCallback(async () => {
    if (pushState !== "subscribed") {
      pushToast({ tone: "amber", title: "Enable notifications first", body: "Turn on push notifications, then send a test." });
      return;
    }
    try {
      const res = await fetch("/api/chat/push/test", { method: "POST", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        pushToast({ tone: "rose", title: "Test failed", body: data?.error || "Unable to send a test notification." });
        return;
      }
      pushToast({
        tone: "green",
        title: "Test notification sent",
        body: Number(data.sent || 0) > 0 ? "Check your device notifications." : "No push subscription was found for this device — turn notifications off and on again.",
      });
    } catch {
      pushToast({ tone: "rose", title: "Test failed", body: "Check your connection and try again." });
    }
  }, [pushState, pushToast]);

  const updatePrefs = useCallback((patch: Partial<Prefs>) => {
    const next = { ...prefsRef.current, ...patch };
    prefsRef.current = next;
    setPrefs(next);
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    void fetch("/api/chat/push/subscribe", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ prefs: next }),
    }).catch(() => {});
  }, []);

  const installApp = useCallback(async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } catch {
      /* ignore */
    }
    setInstallPrompt(null);
  }, [installPrompt]);

  /* ── Conversation actions ─────────────────────────────────────────────── */

  const changePresence = useCallback(
    (next: "online" | "away") => {
      presenceRef.current = next;
      setPresence(next);
      void syncOnce();
    },
    [syncOnce],
  );

  const handleDraft = useCallback((value: string) => {
    draftRef.current = value;
    setDraft(value);
    const cid = activeIdRef.current;
    if (!cid) return;
    if (value.trim() && !noteModeRef.current) {
      const now = Date.now();
      if (now - typingSentAtRef.current > 3500) {
        typingSentAtRef.current = now;
        typingActiveRef.current = true;
        void fetch("/api/chat/agent/typing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ conversationId: cid, typing: true }),
        }).catch(() => {});
      }
    } else if (typingActiveRef.current) {
      typingActiveRef.current = false;
      void fetch("/api/chat/agent/typing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ conversationId: cid, typing: false }),
      }).catch(() => {});
    }
  }, []);

  const insertDraft = useCallback((text: string) => {
    const current = draftRef.current;
    const next = current.trim() ? `${current.replace(/\s+$/, "")} ${text}` : text;
    draftRef.current = next;
    setDraft(next);
  }, []);

  const sendMessage = useCallback(async () => {
    const text = draftRef.current.trim();
    const d = detailRef.current;
    if (!text || !d || sendingRef.current) return;
    const cid = d.conversation.id;
    const internalNote = noteModeRef.current;
    if (!internalNote && !d.permissions.canReply) {
      pushToast({
        tone: "amber",
        title: "You can't reply to this chat",
        body: `It's handled by ${d.conversation.assignedAgentName || "another agent"}. Add an internal note or ask an admin to reassign it.`,
      });
      return;
    }
    const clientId = `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const tempId = -Date.now();
    const temp: AgentMessageView = {
      id: tempId,
      publicId: clientId,
      conversationId: cid,
      senderType: internalNote ? "note" : "agent",
      senderId: initialUser.id,
      senderName: initialUser.name,
      content: text,
      englishText: text,
      visitorText: text,
      language: d.conversation.language || "en",
      translated: false,
      translationError: "",
      kind: internalNote ? "note" : "text",
      clientId,
      meta: {},
      createdAt: new Date().toISOString(),
      deliveredAt: null,
      readAt: null,
    };
    setDetail((prev) => (prev && prev.conversation.id === cid ? { ...prev, messages: [...prev.messages, temp] } : prev));
    draftRef.current = "";
    setDraft("");
    setSending(true);
    sendingRef.current = true;
    if (typingActiveRef.current) {
      typingActiveRef.current = false;
      void fetch("/api/chat/agent/typing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ conversationId: cid, typing: false }),
      }).catch(() => {});
    }
    const restore = () => {
      setDetail((prev) => (prev && prev.conversation.id === cid ? { ...prev, messages: prev.messages.filter((m) => m.id !== tempId) } : prev));
      if (activeIdRef.current === cid) {
        draftRef.current = text;
        setDraft(text);
      }
    };
    try {
      const res = await fetch("/api/chat/agent/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ conversationId: cid, text, internalNote, clientId }),
      });
      if (res.status === 401) {
        goLogin();
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        restore();
        pushToast({ tone: "rose", title: "Message not sent", body: data?.error || "Please check your connection and try again." });
        if (res.status === 409 || res.status === 403) void detailOnce({ markRead: false });
        return;
      }
      if (activeIdRef.current === cid) {
        if (data.detail) setDetail(data.detail as ConversationDetail);
        else if (data.message) {
          const saved = data.message as AgentMessageView;
          setDetail((prev) => (prev && prev.conversation.id === cid ? { ...prev, messages: prev.messages.map((m) => (m.id === tempId ? saved : m)) } : prev));
        }
      }
      void syncOnce();
    } catch {
      restore();
      pushToast({ tone: "rose", title: "Message not sent", body: "You appear to be offline. Your text has been restored — try again." });
    } finally {
      setSending(false);
      sendingRef.current = false;
    }
  }, [detailOnce, goLogin, initialUser.id, initialUser.name, pushToast, syncOnce]);

  const runAction = useCallback(
    async (action: ThreadAction) => {
      const id = activeIdRef.current;
      if (!id || actionBusyRef.current) return;
      actionBusyRef.current = true;
      setActionBusy(true);
      try {
        const headers = { "Content-Type": "application/json" };
        let res: Response;
        if (action === "claim") {
          res = await fetch("/api/chat/agent/claim", { method: "POST", headers, credentials: "same-origin", body: JSON.stringify({ conversationId: id }) });
        } else if (action === "release_ai" || action === "release_waiting") {
          res = await fetch("/api/chat/agent/release", {
            method: "POST",
            headers,
            credentials: "same-origin",
            body: JSON.stringify({ conversationId: id, mode: action === "release_waiting" ? "waiting" : "ai" }),
          });
        } else {
          res = await fetch("/api/chat/agent/close", {
            method: "POST",
            headers,
            credentials: "same-origin",
            body: JSON.stringify({ conversationId: id, action: action === "reopen" ? "reopen" : "close" }),
          });
        }
        if (res.status === 401) {
          goLogin();
          return;
        }
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) {
          pushToast({ tone: "rose", title: "Action failed", body: data?.error || "Please try again." });
          void detailOnce({ markRead: false });
          return;
        }
        if (data.detail && activeIdRef.current === id) setDetail(data.detail as ConversationDetail);
        const done: Record<ThreadAction, string> = {
          claim: "You joined the conversation",
          release_ai: "Returned to the AI assistant",
          release_waiting: "Sent to the waiting queue",
          close: "Conversation marked as resolved",
          reopen: "Conversation reopened",
        };
        pushToast({ tone: "green", title: done[action] });
        void syncOnce();
      } catch {
        pushToast({ tone: "rose", title: "Action failed", body: "Check your connection and try again." });
      } finally {
        actionBusyRef.current = false;
        setActionBusy(false);
      }
    },
    [detailOnce, goLogin, pushToast, syncOnce],
  );

  const assignTo = useCallback(
    async (targetAgentId: number | null) => {
      const id = activeIdRef.current;
      if (!id || actionBusyRef.current) return;
      actionBusyRef.current = true;
      setActionBusy(true);
      try {
        const res = await fetch("/api/chat/agent/assign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ conversationId: id, targetAgentId }),
        });
        if (res.status === 401) {
          goLogin();
          return;
        }
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) {
          pushToast({ tone: "rose", title: "Reassign failed", body: data?.error || "Please try again." });
          return;
        }
        if (data.detail && activeIdRef.current === id) setDetail(data.detail as ConversationDetail);
        const target = targetAgentId === null ? "the AI assistant" : syncRef.current?.agents.find((a) => a.id === targetAgentId)?.name || "the selected agent";
        pushToast({ tone: "green", title: "Conversation reassigned", body: `Now handled by ${target}.` });
        void syncOnce();
      } catch {
        pushToast({ tone: "rose", title: "Reassign failed", body: "Check your connection and try again." });
      } finally {
        actionBusyRef.current = false;
        setActionBusy(false);
      }
    },
    [goLogin, pushToast, syncOnce],
  );

  /* ── Render ───────────────────────────────────────────────────────────── */

  const stats = sync?.stats;
  const agents = useMemo(() => sync?.agents || [], [sync?.agents]);
  const installed = useMemo(() => (typeof window !== "undefined" ? isStandalone() : false), []);
  const pushStatusText =
    pushState === "subscribed"
      ? "On for this device"
      : pushState === "denied"
        ? "Blocked in browser settings"
        : pushState === "unsupported"
          ? "Not supported by this browser"
          : pushState === "loading"
            ? "Connecting…"
            : "Off";

  return (
    <div
      className={
        embedded
          ? "relative flex h-[calc(100dvh-310px)] min-h-[620px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#03110f] text-slate-100 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]"
          : "relative flex h-[100dvh] flex-col overflow-hidden bg-[#03110f] text-slate-100"
      }
    >
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-white/[0.08] bg-[#04130f] px-3 sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/recoverly-mark.png" alt="Recoverly" className="h-8 w-8 shrink-0 rounded-xl object-contain" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold leading-tight text-white">Recoverly Agent</p>
            <p className="flex items-center gap-1.5 text-[10px] leading-tight text-slate-500">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${offline ? "bg-rose-400" : presence === "online" ? "bg-emerald-400" : "bg-amber-400"}`} />
              <span className="truncate">{offline ? "Reconnecting…" : presence === "online" ? "Online · live updates on" : "Away · still receiving chats"}</span>
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {stats ? (
            <div className="hidden items-center gap-1.5 lg:flex">
              <span className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10.5px] font-semibold text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {stats.onlineVisitors} online
              </span>
              {stats.waiting > 0 ? (
                <span className="flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[10.5px] font-bold text-amber-300">
                  <BellRing className="h-3 w-3" />
                  {stats.waiting} waiting
                </span>
              ) : null}
              {unread > 0 ? (
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[10.5px] font-bold text-emerald-300">{unread} unread</span>
              ) : null}
            </div>
          ) : null}

          <div className="flex shrink-0 items-center rounded-full border border-white/[0.08] bg-white/[0.03] p-0.5" role="group" aria-label="Your availability">
            {(["online", "away"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => changePresence(p)}
                className={`rounded-full px-2 py-1 text-[10.5px] font-bold capitalize transition sm:px-2.5 ${
                  presence === p ? (p === "online" ? "bg-emerald-400 text-[#03110f]" : "bg-amber-400 text-[#1c1200]") : "text-slate-400 hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {installPrompt ? (
            <button
              type="button"
              onClick={() => void installApp()}
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 text-[11.5px] font-bold text-emerald-200 transition hover:bg-emerald-400/20 sm:flex"
              title="Install the agent app on this device"
            >
              <Download className="h-3.5 w-3.5" /> Install app
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-300 transition hover:border-white/20 hover:text-white"
            title="Settings & notifications"
            aria-label="Settings and notifications"
          >
            <Settings className="h-4 w-4" />
            {pushState === "subscribed" ? <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" /> : null}
          </button>
        </div>
      </header>

      {/* Main */}
      <div className="flex min-h-0 flex-1">
        <aside className={`${activeId ? "hidden lg:flex" : "flex"} w-full shrink-0 flex-col border-r border-white/[0.08] bg-[#04130f] lg:w-[340px] xl:w-[370px]`}>
          <AgentConversationList
            sync={sync}
            me={{ id: initialUser.id, role: initialUser.role }}
            tab={tab}
            onTab={(t) => {
              setTab(t);
              tabRef.current = t;
            }}
            filter={filter}
            onFilter={setFilter}
            search={search}
            onSearch={setSearch}
            activeId={activeId}
            onOpenConversation={openConversation}
            onOpenVisitor={handleOpenVisitor}
          />
        </aside>

        <section className={`${activeId ? "flex" : "hidden lg:flex"} relative min-w-0 flex-1 flex-col bg-[#03110f]`}>
          {detail ? (
            <AgentThread
              me={{ id: initialUser.id, name: initialUser.name, role: initialUser.role }}
              detail={detail}
              agents={agents}
              draft={draft}
              onDraft={handleDraft}
              noteMode={noteMode}
              onNoteMode={setNoteMode}
              sending={sending}
              actionBusy={actionBusy}
              onSend={() => void sendMessage()}
              onBack={closeThread}
              onAction={(a) => void runAction(a)}
              onAssign={(id) => void assignTo(id)}
              visitorPanelOpen={visitorPanelOpen}
              onToggleVisitorPanel={() => setVisitorPanelOpen((v) => !v)}
              assistOpen={assistOpen}
              onToggleAssist={() => setAssistOpen((v) => !v)}
              onInsertDraft={insertDraft}
              onCloseAssist={() => setAssistOpen(false)}
            />
          ) : (
            <EmptyThread
              loading={detailLoading || !booted}
              waiting={stats?.waiting ?? 0}
              showBack={activeId !== null && !detailLoading}
              onBack={closeThread}
              onOpenWaiting={() => {
                setTab("chats");
                tabRef.current = "chats";
                setFilter("waiting");
              }}
            />
          )}
        </section>
      </div>

      {/* Visitor insights drawer */}
      {visitorPanelOpen && detail ? (
        <div className="absolute inset-0 z-40 flex justify-end">
          <button type="button" className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[2px]" aria-label="Close visitor insights" onClick={() => setVisitorPanelOpen(false)} />
          <div className="relative h-full w-full max-w-[380px] shadow-2xl">
            <AgentVisitorPanel detail={detail} onClose={() => setVisitorPanelOpen(false)} />
          </div>
        </div>
      ) : null}

      {/* Settings drawer */}
      {settingsOpen ? (
        <div className="absolute inset-0 z-50 flex justify-end">
          <button type="button" className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-[2px]" aria-label="Close settings" onClick={() => setSettingsOpen(false)} />
          <div className="rcw-scroll relative flex h-full w-full max-w-[400px] flex-col overflow-y-auto border-l border-white/10 bg-[#04130f] shadow-2xl">
            <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#04130f]/95 px-4 py-3.5 backdrop-blur">
              <div>
                <p className="text-sm font-bold text-white">Settings & notifications</p>
                <p className="mt-0.5 text-[10.5px] text-slate-500">Alerts, availability and your account</p>
              </div>
              <button type="button" onClick={() => setSettingsOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-white" aria-label="Close settings">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-4">
              {/* Profile */}
              <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                <div className="flex items-center gap-3">
                  {initialUser.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={initialUser.avatarUrl} alt={initialUser.name} className="h-11 w-11 rounded-full object-cover" />
                  ) : (
                    <span className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(String(initialUser.id))} text-[13px] font-bold text-white`}>
                      {initials(initialUser.name)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-bold text-white">{initialUser.name}</p>
                    <p className="truncate text-[11px] text-slate-400">@{initialUser.username} · {isAdmin ? "Administrator" : "Support agent"}</p>
                    <p className="truncate text-[10.5px] text-slate-500">{initialUser.email}</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
                  <div className="rounded-lg bg-white/[0.03] px-1 py-1.5">
                    <p className="text-[13px] font-bold leading-none text-emerald-300">{stats?.mineActive ?? 0}</p>
                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">My chats</p>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] px-1 py-1.5">
                    <p className="text-[13px] font-bold leading-none text-cyan-300">{stats?.resolvedToday ?? 0}</p>
                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">Resolved</p>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] px-1 py-1.5">
                    <p className="text-[13px] font-bold leading-none text-violet-300">{stats?.messagesToday ?? 0}</p>
                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">Replies</p>
                  </div>
                </div>
              </section>

              {/* Availability */}
              <section>
                <p className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Availability</p>
                <div className="grid grid-cols-2 gap-2">
                  {(["online", "away"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => changePresence(p)}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[12px] font-bold capitalize transition ${
                        presence === p
                          ? p === "online"
                            ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
                            : "border-amber-400/40 bg-amber-400/15 text-amber-200"
                          : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${p === "online" ? "bg-emerald-400" : "bg-amber-400"}`} />
                      {p === "online" ? "Online" : "Away"}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 px-1 text-[10.5px] leading-relaxed text-slate-500">
                  {presence === "online" ? "You're visible to admins and can be assigned chats." : "You're marked away but will still receive new chats and alerts."}
                </p>
              </section>

              {/* Push notifications */}
              <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-bold text-white">Background notifications</p>
                    <p className="mt-0.5 text-[10.5px] text-slate-500">Push alerts on this device, even when the app is closed.</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide ${
                      pushState === "subscribed"
                        ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                        : pushState === "denied"
                          ? "border-rose-400/30 bg-rose-400/10 text-rose-300"
                          : "border-white/10 bg-white/[0.04] text-slate-400"
                    }`}
                  >
                    {pushStatusText}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {pushState === "subscribed" ? (
                    <>
                      <button type="button" onClick={() => void sendTestPush()} disabled={pushBusy} className="h-9 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 text-[11.5px] font-bold text-slate-200 transition hover:bg-white/[0.08] disabled:opacity-50">
                        Send test notification
                      </button>
                      <button type="button" onClick={() => void disablePush()} disabled={pushBusy} className="h-9 rounded-xl border border-rose-400/25 bg-rose-400/[0.08] px-3 text-[11.5px] font-bold text-rose-200 transition hover:bg-rose-400/15 disabled:opacity-50">
                        Turn off on this device
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void enablePush()}
                      disabled={pushBusy || pushState === "unsupported" || pushState === "loading"}
                      className="flex h-9 items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 text-[11.5px] font-bold text-[#03110f] transition hover:bg-emerald-300 disabled:opacity-50"
                    >
                      {pushBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BellRing className="h-3.5 w-3.5" />}
                      {pushState === "denied" ? "Blocked — check browser settings" : "Enable notifications"}
                    </button>
                  )}
                </div>
                {pushState === "denied" ? (
                  <p className="mt-2 rounded-lg border border-rose-400/20 bg-rose-400/[0.07] px-2.5 py-2 text-[10.5px] leading-relaxed text-rose-200/90">
                    Notifications are blocked for this site. Open your browser's site settings (the lock icon in the address bar) and allow notifications, then try again.
                  </p>
                ) : null}
                {pushState === "unsupported" ? (
                  <p className="mt-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-[10.5px] leading-relaxed text-slate-400">
                    This browser doesn't support Web Push. On iPhone or iPad, add the agent app to your Home Screen first, then enable notifications from here.
                  </p>
                ) : null}

                <div className="mt-3 space-y-0.5 border-t border-white/[0.06] pt-2">
                  <Toggle checked={prefs.new_message} onChange={(v) => updatePrefs({ new_message: v })} label="New visitor messages" hint="When a visitor sends a chat message" />
                  <Toggle checked={prefs.handoff} onChange={(v) => updatePrefs({ handoff: v })} label="Visitors waiting for an agent" hint="When the AI hands a chat to the team" />
                  <Toggle checked={prefs.new_visitor} onChange={(v) => updatePrefs({ new_visitor: v })} label="New visitors on the site" />
                  <Toggle checked={prefs.visitor_returned} onChange={(v) => updatePrefs({ visitor_returned: v })} label="Returning visitors" />
                  <Toggle checked={prefs.navigation} onChange={(v) => updatePrefs({ navigation: v })} label="Page navigation" hint="Push notifications only — not shown as in-app pop-ups" />
                  <Toggle checked={prefs.sound} onChange={(v) => updatePrefs({ sound: v })} label="Sound alerts" hint="Plays a short chime in this tab for urgent alerts" />
                </div>
                <p className="mt-2 px-1 text-[10px] leading-relaxed text-slate-500">Preferences apply to every device where you enable notifications.</p>
              </section>

              {/* App */}
              <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                <p className="text-[12.5px] font-bold text-white">Agent app</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">
                  {installed
                    ? "You're using the installed app. It opens full-screen and can receive background notifications."
                    : "Install Recoverly Agent on your phone or desktop for full-screen chat, home-screen shortcuts and reliable background notifications."}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {installPrompt && !installed ? (
                    <button type="button" onClick={() => void installApp()} className="flex h-9 items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 text-[11.5px] font-bold text-emerald-200 transition hover:bg-emerald-400/20">
                      <Download className="h-3.5 w-3.5" /> Install app
                    </button>
                  ) : null}
                  {isAdmin && !embedded ? (
                    <a href="/admin/live-chat" className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 text-[11.5px] font-bold text-slate-200 transition hover:bg-white/[0.08]">
                      <ShieldCheck className="h-3.5 w-3.5" /> Admin console
                    </a>
                  ) : null}
                  {embedded ? (
                    <a href="/agent" className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 text-[11.5px] font-bold text-slate-200 transition hover:bg-white/[0.08]">
                      <Headphones className="h-3.5 w-3.5" /> Open agent app
                    </a>
                  ) : null}
                </div>
                {!installPrompt && !installed ? (
                  <p className="mt-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-[10.5px] leading-relaxed text-slate-400">
                    <Smartphone className="mr-1 inline h-3 w-3 -translate-y-px" />
                    On iPhone/iPad: tap Share → Add to Home Screen. On Android/Chrome: open the browser menu → Install app. On desktop Chrome/Edge: click the install icon in the address bar.
                  </p>
                ) : null}
              </section>

              {/* Sign out */}
              <form action={logoutAction}>
                <button type="submit" className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-400/[0.08] text-[12px] font-bold text-rose-200 transition hover:bg-rose-400/15">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </form>
              <p className="pb-2 text-center text-[10px] text-slate-600">Recoverly Agent · live chat workspace</p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Visitor profile modal (visitors without a conversation yet) */}
      {visitorModalLoading || visitorDetail ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <button
            type="button"
            className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-[2px]"
            aria-label="Close visitor profile"
            onClick={() => {
              setVisitorDetail(null);
              setVisitorModalLoading(false);
            }}
          />
          <div className="rcw-scroll relative max-h-[88%] w-full max-w-[460px] overflow-y-auto rounded-2xl border border-white/10 bg-[#061813] p-4 shadow-2xl">
            {visitorDetail ? (
              <VisitorProfileModal
                detail={visitorDetail}
                onClose={() => setVisitorDetail(null)}
                onOpenChat={(cid) => {
                  setVisitorDetail(null);
                  openConversation(cid);
                  setVisitorPanelOpen(true);
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin" />
                <p className="mt-2 text-[11.5px]">Loading visitor profile…</p>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* Toasts */}
      <div className="pointer-events-none absolute right-2 top-[64px] z-[80] flex w-[min(92%,380px)] flex-col gap-2 sm:right-4">
        {toasts.map((t) => (
          <div key={t.id} className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 shadow-2xl backdrop-blur-md ${toastToneClasses(t.tone)}`} role="status">
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-bold">{t.title}</p>
              {t.body ? <p className="mt-0.5 break-words text-[11px] leading-relaxed opacity-85">{t.body}</p> : null}
              {t.actionLabel && t.onAction ? (
                <button
                  type="button"
                  onClick={() => {
                    const fn = t.onAction;
                    dismissToast(t.id);
                    fn?.();
                  }}
                  className="mt-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-[10.5px] font-bold transition hover:bg-white/25"
                >
                  {t.actionLabel}
                </button>
              ) : null}
            </div>
            <button type="button" onClick={() => dismissToast(t.id)} className="shrink-0 rounded-md p-0.5 opacity-60 transition hover:opacity-100" aria-label="Dismiss notification">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Small presentational helpers ───────────────────────────────────────── */

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (value: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-3 rounded-xl px-1 py-2 text-left transition hover:bg-white/[0.03]">
      <span className="min-w-0">
        <span className="block text-[12px] font-semibold text-slate-200">{label}</span>
        {hint ? <span className="mt-0.5 block text-[10.5px] leading-snug text-slate-500">{hint}</span> : null}
      </span>
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? "bg-emerald-400" : "bg-white/10"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? "left-[18px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}

function EmptyThread({
  loading,
  waiting,
  showBack,
  onBack,
  onOpenWaiting,
}: {
  loading: boolean;
  waiting: number;
  showBack: boolean;
  onBack: () => void;
  onOpenWaiting: () => void;
}) {
  return (
    <div className="rcw-pattern relative flex h-full flex-col items-center justify-center px-6 text-center">
      {showBack ? (
        <button
          type="button"
          onClick={onBack}
          className="absolute left-3 top-3 flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 text-[11.5px] font-bold text-slate-300 transition hover:border-white/20 hover:text-white lg:hidden"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All chats
        </button>
      ) : null}
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300">
        {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : <MessageSquare className="h-6 w-6" />}
      </span>
      <p className="mt-4 text-[15px] font-bold text-white">{loading ? "Loading conversation…" : "Select a conversation"}</p>
      <p className="mt-1.5 max-w-[300px] text-[12px] leading-relaxed text-slate-400">
        {loading
          ? "Fetching the latest messages and visitor details."
          : "Pick a chat from the list to read the full history, see where the visitor is browsing and reply in their language."}
      </p>
      {!loading && waiting > 0 ? (
        <button type="button" onClick={onOpenWaiting} className="mt-4 flex h-9 items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/15 px-3.5 text-[12px] font-bold text-amber-200 transition hover:bg-amber-400/25">
          <BellRing className="h-3.5 w-3.5" /> {waiting} visitor{waiting === 1 ? "" : "s"} waiting for an agent
        </button>
      ) : null}
      <div className="mt-6 grid max-w-[360px] grid-cols-3 gap-2 text-left">
        {[
          { icon: UserRound, title: "Visitor insights", body: "Location, device, pages and time on site" },
          { icon: ShieldCheck, title: "Take over", body: "Join any chat or send it back to AI" },
          { icon: BellRing, title: "Stay notified", body: "Sound, desktop and background push" },
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
              <Icon className="h-4 w-4 text-emerald-300" />
              <p className="mt-1.5 text-[11px] font-bold text-slate-200">{f.title}</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{f.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function VisitorProfileModal({ detail, onClose, onOpenChat }: { detail: VisitorDetail; onClose: () => void; onOpenChat: (conversationId: number) => void }) {
  const v = detail.visitor;
  const label = v.name || v.email || `Visitor ${v.id.slice(0, 6)}`;
  const location = [v.city, v.region, v.country].filter(Boolean).join(", ");
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative shrink-0">
            <span className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(v.id)} text-[14px] font-bold text-white`}>{initials(label)}</span>
            <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#061813] ${v.isOnline ? "bg-emerald-400" : "bg-slate-600"}`} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold text-white">{label}</p>
            <p className="truncate text-[11px] text-slate-400">
              {v.email || "No email shared"} · {v.isOnline ? "Online now" : `Last seen ${timeAgo(v.lastSeenAt)}`}
            </p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-white" aria-label="Close visitor profile">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {v.userId ? (
          <span className="rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">Signed-in customer</span>
        ) : (
          <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold text-slate-300">Guest visitor</span>
        )}
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold text-slate-300">
          {flagFor(v.language)} {languageNative(v.language)}
        </span>
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold capitalize text-slate-300">
          {v.deviceType} · {v.browser} · {v.os}
        </span>
        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold text-slate-300">
          {v.visitCount} visit{v.visitCount === 1 ? "" : "s"} · {fmtDurationShort(v.totalActiveSeconds)} on site
        </span>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <InfoRow label="Current page" value={pageLabel(v.currentPage)} hint={v.currentPage} />
        <InfoRow label="Location" value={location || "Unknown"} hint={v.timezone || ""} />
        <InfoRow label="First seen" value={fmtDateTime(v.firstSeenAt)} />
        <InfoRow label="Last active" value={timeAgo(v.lastActiveAt)} />
        <InfoRow label="Landing page" value={pageLabel(v.landingPage)} hint={v.landingPage} />
        <InfoRow label="Referrer" value={v.referrer ? v.referrer.replace(/^https?:\/\//, "").slice(0, 40) : "Direct"} />
      </div>

      {detail.conversations.length > 0 ? (
        <div className="mt-4">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Conversations</p>
          <div className="space-y-1.5">
            {detail.conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onOpenChat(c.id)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 text-left transition hover:border-emerald-400/30 hover:bg-emerald-400/[0.05]"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className={`rounded-md border px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide ${statusChipClasses(c.status)}`}>{c.status === "waiting" ? "Needs agent" : c.status === "closed" ? "Resolved" : c.status === "assigned" ? "In progress" : "AI handling"}</span>
                    <span className="truncate text-[10.5px] text-slate-500">{fmtDateTime(c.updatedAt)}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-[11.5px] text-slate-300">{c.lastMessagePreview || "No messages yet"}</span>
                </span>
                <span className="shrink-0 text-[10.5px] font-bold text-emerald-300">Open chat →</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {detail.pages.length > 0 ? (
        <div className="mt-4">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Recent pages</p>
          <ul className="rcw-scroll max-h-[200px] space-y-1 overflow-y-auto pr-1">
            {detail.pages.slice(0, 24).map((p) => (
              <li key={p.id} className="flex items-center gap-2 rounded-lg bg-white/[0.025] px-2.5 py-1.5 text-[11px]">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-slate-200">{pageLabel(p.path)}</span>
                  <span className="block truncate text-[10px] text-slate-500">{p.path}</span>
                </span>
                <span className="shrink-0 text-[10px] text-slate-500">{fmtDateTime(p.enteredAt)}</span>
                <span className="w-10 shrink-0 text-right text-[10px] font-semibold text-emerald-300/90">{fmtDurationShort(p.durationSeconds)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function InfoRow({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2">
      <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-0.5 truncate text-[12px] font-semibold text-slate-200" title={hint || value}>
        {value}
      </p>
      {hint && hint !== value ? <p className="mt-0.5 truncate text-[10px] text-slate-500">{hint}</p> : null}
    </div>
  );
}
