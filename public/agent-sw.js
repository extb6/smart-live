/* Recoverly Agent — service worker for push notifications, background pulse and notification clicks. */
const SW_VERSION = "recoverly-agent-v1";
const PULSE_CACHE = "rc-agent-pulse-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("rc-agent-pulse-") && k !== PULSE_CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "skip-waiting") self.skipWaiting();
});

function normalizeUrl(url) {
  try {
    return new URL(url || "/agent", self.location.origin).href;
  } catch (_e) {
    return new URL("/agent", self.location.origin).href;
  }
}

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_e) {
    payload = { title: "Recoverly Agent", body: event.data ? event.data.text() : "You have a new update." };
  }
  const title = payload.title || "Recoverly Agent";
  const data = payload.data || {};
  const url = normalizeUrl(payload.url || data.url || "/agent");
  const options = {
    body: payload.body || "You have a new update in the live chat.",
    icon: payload.icon || "/brand/recoverly-favicon.png",
    badge: payload.badge || "/brand/recoverly-favicon.png",
    tag: payload.tag || data.tag || "recoverly-agent",
    renotify: true,
    requireInteraction: Boolean(payload.requireInteraction),
    vibrate: [120, 60, 120],
    data: { ...data, url },
    actions: [
      { action: "open", title: "Open chat" },
      { action: "dismiss", title: "Dismiss" },
    ],
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "dismiss") return;
  const data = event.notification.data || {};
  const target = normalizeUrl(data.url || "/agent");
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of all) {
        try {
          const clientUrl = new URL(client.url);
          if (clientUrl.origin === self.location.origin && clientUrl.pathname.startsWith("/agent")) {
            await client.focus();
            client.postMessage({ type: "open-chat", url: target, conversationId: data.conversationId || null, visitorId: data.visitorId || null });
            return;
          }
        } catch (_e) {
          /* ignore malformed client urls */
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});

async function readPulseState() {
  try {
    const cache = await caches.open(PULSE_CACHE);
    const res = await cache.match("/__pulse_state");
    if (!res) return { lastEventId: 0 };
    return await res.json();
  } catch (_e) {
    return { lastEventId: 0 };
  }
}

async function writePulseState(state) {
  try {
    const cache = await caches.open(PULSE_CACHE);
    await cache.put("/__pulse_state", new Response(JSON.stringify(state), { headers: { "Content-Type": "application/json" } }));
  } catch (_e) {
    /* best-effort */
  }
}

/* Background periodic sync (Android Chrome installed PWA) — complements Web Push when supported. */
self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "recoverly-agent-pulse") return;
  event.waitUntil(
    (async () => {
      try {
        const res = await fetch("/api/chat/agent/pulse", { credentials: "include", cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!data || !data.ok) return;
        const state = await readPulseState();
        const ev = data.latestEvent;
        const latestId = ev ? Number(ev.id) : 0;
        const ownEvent = ev && Number(ev.actor_id) === Number(data.meId) && (ev.type === "new_message" || ev.type === "note_added");
        if (latestId > Number(state.lastEventId || 0) && !ownEvent && (data.unread > 0 || data.waiting > 0 || (ev && ["new_visitor", "visitor_returned", "handoff_requested"].includes(ev.type)))) {
          await self.registration.showNotification(data.waiting > 0 ? "A visitor is waiting for an agent" : "New activity on Recoverly Live Chat", {
            body: `${data.onlineVisitors || 0} visitor${data.onlineVisitors === 1 ? "" : "s"} online · ${data.unread || 0} unread · ${data.waiting || 0} waiting`,
            icon: "/brand/recoverly-favicon.png",
            badge: "/brand/recoverly-favicon.png",
            tag: "agent-pulse",
            renotify: true,
            vibrate: [120, 60, 120],
            data: { url: normalizeUrl(ev && ev.conversation_id ? `/agent?chat=${ev.conversation_id}` : "/agent") },
          });
        }
        await writePulseState({ lastEventId: Math.max(latestId, Number(state.lastEventId || 0)), at: Date.now() });
      } catch (_e) {
        /* silent — the app will catch up when opened */
      }
    })(),
  );
});

self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keyRes = await fetch("/api/chat/push/key", { credentials: "include", cache: "no-store" });
        if (!keyRes.ok) return;
        const { publicKey } = await keyRes.json();
        if (!publicKey) return;
        const padded = publicKey + "=".repeat((4 - (publicKey.length % 4)) % 4);
        const raw = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
        const arr = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i += 1) arr[i] = raw.charCodeAt(i);
        const sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: arr });
        await fetch("/api/chat/push/subscribe", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subscription: sub.toJSON() }),
        });
      } catch (_e) {
        /* ignore */
      }
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  // Network-first for navigations with a tiny offline fallback so the installed app never shows a browser error.
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(
          '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Recoverly Agent</title><style>body{background:#03110f;color:#eafff7;font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px}a{color:#34f0a8}</style></head><body><div><h1>You\'re offline</h1><p>Recoverly Agent needs a connection to receive live chats.</p><p><a href="/agent">Try again</a></p></div></body></html>',
          { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
        ),
    ),
  );
});
