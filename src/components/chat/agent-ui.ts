import { LANGUAGE_BY_CODE } from "@/lib/languages";

export function initials(nameOrEmail: string): string {
  const base = (nameOrEmail || "V").trim();
  if (!base) return "V";
  if (base.includes("@")) return base.slice(0, 2).toUpperCase();
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_GRADIENTS = [
  "from-emerald-400 to-teal-600",
  "from-cyan-400 to-sky-600",
  "from-violet-400 to-indigo-600",
  "from-amber-400 to-orange-600",
  "from-rose-400 to-pink-600",
  "from-lime-400 to-emerald-600",
  "from-fuchsia-400 to-purple-600",
  "from-sky-400 to-blue-600",
];

export function avatarGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < (seed || "").length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

export function flagFor(code: string | null | undefined): string {
  return LANGUAGE_BY_CODE.get(code || "en")?.flag || "🌐";
}

export function languageNative(code: string | null | undefined): string {
  return LANGUAGE_BY_CODE.get(code || "en")?.native || "English";
}

export function languageName(code: string | null | undefined): string {
  return LANGUAGE_BY_CODE.get(code || "en")?.name || "English";
}

export function fmtDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

export function fmtDurationShort(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

export function fmtTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function fmtDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function fmtDay(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yest.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric", year: d.getFullYear() !== today.getFullYear() ? "numeric" : undefined });
}

export function timeAgo(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return "—";
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return "—";
  const diff = Math.max(0, Math.floor((now - t) / 1000));
  if (diff < 8) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function fmtListTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const yest = new Date();
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function pageLabel(path: string): string {
  if (!path) return "/";
  const clean = path.split("?")[0];
  const map: Record<string, string> = {
    "/": "Home",
    "/plans": "Explore Plans",
    "/app/plans": "Auto Trading Plans",
    "/markets": "Markets",
    "/app/markets": "Live Markets",
    "/app": "Dashboard",
    "/app/deposits": "Deposits",
    "/app/withdrawals": "Withdrawals",
    "/app/trade": "Trading Terminal",
    "/app/trade/futures": "Futures Desk",
    "/app/trade/margin": "Margin Desk",
    "/app/trade/forex": "Forex Desk",
    "/app/trade/bonds": "Bonds Desk",
    "/app/trade/etf": "ETF Desk",
    "/app/portfolio": "Trade Portfolio",
    "/app/portfolio/forex": "Forex Terminal",
    "/app/portfolio/margin": "Margin Terminal",
    "/app/portfolio/futures": "Futures Terminal",
    "/app/portfolio/history": "Trade History",
    "/app/recovery": "Fund Recovery",
    "/app/kyc": "KYC",
    "/app/settings": "Settings",
    "/app/help": "Help & Support",
    "/app/bots": "Recoverly Bots",
    "/app/staking": "Staking",
    "/app/mining": "Cloud Mining",
    "/app/referrals": "Referrals",
    "/app/bonuses": "Bonuses",
    "/app/transfers": "Transfers",
    "/app/wallets": "Saved Wallets",
    "/app/transactions": "Transactions",
    "/app/notifications": "Notifications",
    "/app/ambassador": "Ambassador",
    "/register": "Create Account",
    "/login": "Sign In",
    "/staking": "Staking",
    "/mining": "Cloud Mining",
    "/calculator": "Income Calculator",
    "/convert": "Convert",
    "/fees": "Fees",
    "/security": "Security",
    "/academy": "Academy",
    "/blog": "Blog",
    "/faqs": "FAQs",
    "/about": "About",
    "/contact": "Contact",
    "/license": "License & Regulation",
    "/privacy-policy": "Privacy Policy",
    "/terms-and-conditions": "Terms & Conditions",
    "/risk-disclosure": "Risk Disclosure",
  };
  return map[clean] || clean.replace(/^\//, "").replace(/\//g, " › ") || "Home";
}

export function statusLabel(status: string): string {
  switch (status) {
    case "ai":
      return "AI handling";
    case "waiting":
      return "Waiting for agent";
    case "assigned":
      return "In progress";
    case "closed":
      return "Resolved";
    default:
      return status;
  }
}

export function eventCopy(event: { type: string; payload?: Record<string, unknown>; actor_type?: string; actor_id?: number | null }): { title: string; body: string; tone: "green" | "amber" | "cyan" | "violet" | "rose" | "slate" } {
  const p = (event.payload || {}) as Record<string, unknown>;
  const label = String(p.label || p.agentName || "Visitor");
  switch (event.type) {
    case "new_visitor":
      return { title: "New visitor", body: `${label}${p.location ? ` from ${p.location}` : ""} is viewing ${p.page || "/"}`, tone: "green" };
    case "visitor_returned":
      return { title: "Visitor returned", body: `${label} is back on ${p.page || "the site"}`, tone: "cyan" };
    case "visitor_navigation":
      return { title: `${label} navigated`, body: `${p.from || "previous page"} → ${p.to || "new page"}${p.title ? ` (${p.title})` : ""}`, tone: "cyan" };
    case "new_message":
      return {
        title: event.actor_type === "visitor" ? `Message from ${label}` : `${p.agentName || "Support"} replied`,
        body: String(p.preview || "New message"),
        tone: event.actor_type === "visitor" ? "green" : "violet",
      };
    case "handoff_requested":
      return { title: "Visitor needs an agent", body: `${label}${p.location ? ` · ${p.location}` : ""} is waiting for a human specialist`, tone: "amber" };
    case "conversation_claimed":
      return { title: "Chat joined", body: `${p.agentName || "An agent"} joined the conversation with ${label}`, tone: "violet" };
    case "conversation_reassigned":
      return { title: "Chat reassigned", body: `${p.agentName || "An agent"} took over the chat with ${label}`, tone: "amber" };
    case "conversation_released":
      return { title: "Chat released", body: `The conversation with ${label} was returned to the queue`, tone: "slate" };
    case "conversation_closed":
      return { title: "Chat resolved", body: `${p.agentName || "An agent"} marked ${label}'s chat as resolved`, tone: "slate" };
    case "conversation_reopened":
      return { title: "Chat reopened", body: `${p.agentName || "An agent"} reopened ${label}'s chat`, tone: "violet" };
    case "language_changed":
      return { title: "Language switched", body: `${label} switched the chat language to ${languageNative(String(p.language || "en"))}`, tone: "slate" };
    case "profile_updated":
      return { title: "Visitor details updated", body: `${label} shared contact details`, tone: "slate" };
    case "note_added":
      return { title: "Internal note added", body: `${p.agentName || "An agent"} added a private note`, tone: "amber" };
    default:
      return { title: event.type.replace(/_/g, " "), body: "", tone: "slate" };
  }
}

export function eventToneClasses(tone: string): string {
  switch (tone) {
    case "green":
      return "border-emerald-400/25 bg-emerald-400/10 text-emerald-300";
    case "amber":
      return "border-amber-400/25 bg-amber-400/10 text-amber-300";
    case "cyan":
      return "border-cyan-400/25 bg-cyan-400/10 text-cyan-300";
    case "violet":
      return "border-violet-400/25 bg-violet-400/10 text-violet-300";
    case "rose":
      return "border-rose-400/25 bg-rose-400/10 text-rose-300";
    default:
      return "border-white/10 bg-white/[0.05] text-slate-300";
  }
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as unknown as { standalone?: boolean }).standalone);
}

export function soundPing(): void {
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const now = ctx.currentTime;
    [880, 1175].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.075, now + i * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.25);
    });
    setTimeout(() => ctx.close().catch(() => {}), 700);
  } catch {
    /* sound is optional */
  }
}
