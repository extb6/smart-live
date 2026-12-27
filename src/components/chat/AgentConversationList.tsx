"use client";

import { useMemo } from "react";
import {
  Activity,
  Bell,
  Bot,
  Headset,
  Inbox,
  Laptop,
  MessageSquare,
  Search,
  ShieldCheck,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";
import type { SyncResult } from "@/lib/chat/agent-service";
import {
  avatarGradient,
  eventCopy,
  eventToneClasses,
  flagFor,
  fmtListTime,
  initials,
  pageLabel,
  statusLabel,
  timeAgo,
} from "./agent-ui";

export type AgentTab = "chats" | "visitors" | "alerts" | "team";
export type ConversationFilter = "all" | "waiting" | "mine" | "unassigned" | "ai" | "closed";
export type SyncVisitor = SyncResult["visitors"][number];

type Props = {
  sync: SyncResult | null;
  me: { id: number; role: string };
  tab: AgentTab;
  onTab: (tab: AgentTab) => void;
  filter: ConversationFilter;
  onFilter: (filter: ConversationFilter) => void;
  search: string;
  onSearch: (value: string) => void;
  activeId: number | null;
  onOpenConversation: (id: number) => void;
  onOpenVisitor: (visitor: SyncVisitor) => void;
};

export function statusChipClasses(status: string): string {
  switch (status) {
    case "waiting":
      return "border-amber-400/30 bg-amber-400/10 text-amber-300";
    case "assigned":
      return "border-emerald-400/30 bg-emerald-400/10 text-emerald-300";
    case "ai":
      return "border-cyan-400/30 bg-cyan-400/10 text-cyan-300";
    case "closed":
      return "border-white/10 bg-white/[0.05] text-slate-400";
    default:
      return "border-white/10 bg-white/[0.05] text-slate-300";
  }
}

function deviceIcon(type: string) {
  if (type === "mobile") return Smartphone;
  if (type === "tablet") return Tablet;
  return Laptop;
}

const FILTERS: { id: ConversationFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "waiting", label: "Waiting" },
  { id: "mine", label: "Mine" },
  { id: "unassigned", label: "Unassigned" },
  { id: "ai", label: "AI" },
  { id: "closed", label: "Resolved" },
];

export function AgentConversationList({
  sync,
  me,
  tab,
  onTab,
  filter,
  onFilter,
  search,
  onSearch,
  activeId,
  onOpenConversation,
  onOpenVisitor,
}: Props) {
  const isAdmin = me.role === "admin";
  const q = search.trim().toLowerCase();

  const conversations = useMemo(() => {
    const list = sync?.conversations || [];
    return list.filter((c) => {
      if (filter === "closed" && c.status !== "closed") return false;
      if (filter !== "closed" && c.status === "closed") return false;
      if (filter === "waiting" && c.status !== "waiting") return false;
      if (filter === "mine" && !(c.assignedAgentId === me.id && c.status !== "closed")) return false;
      if (filter === "unassigned" && !(c.status !== "closed" && !c.assignedAgentId)) return false;
      if (filter === "ai" && c.status !== "ai") return false;
      if (!q) return true;
      const hay = [
        c.visitor.name,
        c.visitor.email,
        c.visitor.id,
        c.lastMessagePreview,
        c.assignedAgentName,
        c.visitor.currentPage,
        c.visitor.country,
        c.visitor.city,
        statusLabel(c.status),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [sync?.conversations, filter, q, me.id]);

  const visitors = useMemo(() => {
    const list = sync?.visitors || [];
    if (!q) return list;
    return list.filter((v) =>
      [v.label, v.name, v.email, v.id, v.page, v.pageTitle, v.country, v.city, v.browser, v.os, v.deviceType, v.language]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [sync?.visitors, q]);

  const alerts = useMemo(() => {
    const list = [...(sync?.recentEvents || [])].reverse();
    if (!q) return list;
    return list.filter((e) => {
      const copy = eventCopy(e);
      return `${copy.title} ${copy.body} ${e.type}`.toLowerCase().includes(q);
    });
  }, [sync?.recentEvents, q]);

  const agents = useMemo(() => {
    const list = sync?.agents || [];
    if (!q) return list;
    return list.filter((a) => `${a.name} ${a.username} ${a.email} ${a.role}`.toLowerCase().includes(q));
  }, [sync?.agents, q]);

  const openCount = useMemo(() => (sync?.conversations || []).filter((c) => c.status !== "closed").length, [sync?.conversations]);
  const waitingCount = sync?.stats.waiting ?? 0;
  const onlineCount = sync?.stats.onlineVisitors ?? 0;

  const tabs: { id: AgentTab; label: string; icon: typeof Inbox; count?: number; dot?: boolean }[] = [
    { id: "chats", label: "Chats", icon: Inbox, count: openCount },
    { id: "visitors", label: "Visitors", icon: Users, count: onlineCount },
    { id: "alerts", label: "Alerts", icon: Bell, dot: waitingCount > 0 },
  ];
  if (isAdmin) tabs.push({ id: "team", label: "Team", icon: ShieldCheck, count: sync?.stats.onlineAgents ?? 0 });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Tabs */}
      <div className="flex shrink-0 items-center gap-1 border-b border-white/[0.07] px-2.5 pt-2.5">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTab(t.id)}
              className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-t-lg px-2 pb-2.5 pt-2 text-[11.5px] font-semibold transition ${
                active ? "text-emerald-300" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
              {typeof t.count === "number" && t.count > 0 ? (
                <span
                  className={`rounded-full px-1.5 py-px text-[9.5px] font-bold leading-4 ${
                    active ? "bg-emerald-400/15 text-emerald-300" : "bg-white/[0.07] text-slate-400"
                  }`}
                >
                  {t.count}
                </span>
              ) : null}
              {t.dot ? <span className="absolute right-2 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-400" /> : null}
              {active ? <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-emerald-400" /> : null}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="shrink-0 px-3 pb-2 pt-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={tab === "visitors" ? "Search visitors, pages, countries…" : tab === "team" ? "Search team…" : tab === "alerts" ? "Search alerts…" : "Search chats by name, email, message…"}
            className="h-9 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pl-9 pr-3 text-[12.5px] text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-emerald-400/40 focus:bg-white/[0.05]"
          />
        </div>
      </div>

      {/* Chats tab */}
      {tab === "chats" ? (
        <>
          <div className="rcw-scroll flex shrink-0 items-center gap-1.5 overflow-x-auto px-3 pb-2.5">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onFilter(f.id)}
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition ${
                    active
                      ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200"
                      : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
          <div className="rcw-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-3">
            {!sync ? (
              <ListSkeleton />
            ) : conversations.length === 0 ? (
              <EmptyHint icon={MessageSquare} title="No conversations here" body={q ? "Try a different search or filter." : "New chats will appear here as visitors reach out."} />
            ) : (
              <ul className="space-y-0.5">
                {conversations.map((c) => {
                  const label = c.visitor.name || c.visitor.email || `Visitor ${c.visitor.id.slice(0, 6)}`;
                  const active = c.id === activeId;
                  const unread = c.unreadAgentCount > 0 && !active;
                  const prefix = c.lastSenderType === "ai" ? `${sync?.settings.aiName || "AI"}: ` : c.lastSenderType === "agent" ? "You: " : "";
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => onOpenConversation(c.id)}
                        className={`group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition ${
                          active ? "bg-emerald-400/[0.09] ring-1 ring-inset ring-emerald-400/25" : "hover:bg-white/[0.04]"
                        }`}
                      >
                        <span className="relative shrink-0">
                          <span className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(c.visitor.id)} text-[12.5px] font-bold text-white shadow-lg`}>
                            {initials(label)}
                          </span>
                          <span
                            className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#04130f] ${
                              c.visitor.online ? "bg-emerald-400" : "bg-slate-600"
                            }`}
                            title={c.visitor.online ? "Online now" : "Offline"}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className={`truncate text-[13px] font-semibold ${unread ? "text-white" : "text-slate-100"}`}>{label}</span>
                            <span className="shrink-0 text-[11px] leading-none">{flagFor(c.visitor.language)}</span>
                            <span className="ml-auto shrink-0 text-[10px] text-slate-500">{fmtListTime(c.lastMessageAt || c.createdAt)}</span>
                          </span>
                          <span className="mt-0.5 flex items-center gap-1.5">
                            <span className={`min-w-0 flex-1 truncate text-[11.5px] ${unread ? "font-medium text-slate-200" : "text-slate-400"}`}>
                              {c.visitor.isTyping && c.status !== "closed" ? (
                                <span className="text-emerald-300">typing…</span>
                              ) : c.lastMessagePreview ? (
                                <>
                                  {prefix}
                                  {c.lastMessagePreview}
                                </>
                              ) : (
                                <span className="italic text-slate-500">No messages yet</span>
                              )}
                            </span>
                            {unread ? (
                              <span className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-emerald-400 px-1 text-[10px] font-bold text-[#03110f]">
                                {c.unreadAgentCount > 99 ? "99+" : c.unreadAgentCount}
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-1 flex flex-wrap items-center gap-1">
                            <span className={`rounded-md border px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide ${statusChipClasses(c.status)}`}>
                              {c.status === "waiting" ? "Needs agent" : statusLabel(c.status)}
                            </span>
                            {c.assignedAgentName && c.status === "assigned" ? (
                              <span className="truncate rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-px text-[9.5px] font-semibold text-slate-300">
                                {c.assignedAgentName}
                              </span>
                            ) : null}
                            {c.handoffReason && c.status === "waiting" && c.handoffReason !== "agent_released" ? (
                              <span className="truncate rounded-md border border-amber-400/20 bg-amber-400/[0.07] px-1.5 py-px text-[9.5px] font-semibold capitalize text-amber-300/90">
                                {c.handoffReason.replace(/_/g, " ")}
                              </span>
                            ) : null}
                            <span className="ml-auto max-w-[110px] truncate text-[10px] text-slate-500">{pageLabel(c.visitor.currentPage)}</span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      ) : null}

      {/* Visitors tab */}
      {tab === "visitors" ? (
        <div className="rcw-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          {!sync ? (
            <ListSkeleton />
          ) : visitors.length === 0 ? (
            <EmptyHint icon={Users} title="No visitors found" body={q ? "Try a different search." : "Visitors browsing the site will show up here in real time."} />
          ) : (
            <ul className="space-y-0.5">
              {visitors.map((v) => {
                const DeviceIcon = deviceIcon(v.deviceType);
                return (
                  <li key={v.id}>
                    <button
                      type="button"
                      onClick={() => onOpenVisitor(v)}
                      className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-white/[0.04]"
                    >
                      <span className="relative shrink-0">
                        <span className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(v.id)} text-[12px] font-bold text-white`}>
                          {initials(v.label)}
                        </span>
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#04130f] ${v.online ? "bg-emerald-400" : "bg-slate-600"}`}
                          title={v.online ? "Online now" : "Offline"}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-[12.5px] font-semibold text-slate-100">{v.label}</span>
                          <span className="shrink-0 text-[11px] leading-none">{flagFor(v.language)}</span>
                          <span className="ml-auto shrink-0 text-[10px] text-slate-500">{v.online ? "now" : timeAgo(v.lastSeenAt)}</span>
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                          <span className="truncate">{pageLabel(v.page)}</span>
                          <span className="shrink-0 text-slate-600">·</span>
                          <DeviceIcon className="h-3 w-3 shrink-0 text-slate-500" />
                          <span className="truncate">{[v.city, v.country].filter(Boolean).join(", ") || "Unknown location"}</span>
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-1">
                          {v.typing ? (
                            <span className="rounded-md border border-emerald-400/25 bg-emerald-400/10 px-1.5 py-px text-[9.5px] font-bold text-emerald-300">typing…</span>
                          ) : null}
                          {v.userId ? (
                            <span className="rounded-md border border-emerald-400/20 bg-emerald-400/[0.06] px-1.5 py-px text-[9.5px] font-semibold text-emerald-300/90">Signed in</span>
                          ) : (
                            <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-px text-[9.5px] font-semibold text-slate-400">Guest</span>
                          )}
                          {v.conversationStatus ? (
                            <span className={`rounded-md border px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide ${statusChipClasses(v.conversationStatus)}`}>
                              {statusLabel(v.conversationStatus)}
                            </span>
                          ) : null}
                          <span className="ml-auto text-[10px] text-slate-500">
                            {v.visitCount} visit{v.visitCount === 1 ? "" : "s"}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}

      {/* Alerts tab */}
      {tab === "alerts" ? (
        <div className="rcw-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          {!sync ? (
            <ListSkeleton />
          ) : (
            <>
              <p className="mb-2 mt-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                <Bell className="h-3 w-3" /> Recent alerts
              </p>
              {alerts.length === 0 ? (
                <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-4 text-center text-[11.5px] text-slate-500">
                  {q ? "No alerts match your search." : "No alerts yet. Visitor activity and agent requests will appear here."}
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {alerts.map((e) => {
                    const copy = eventCopy(e);
                    const clickable = Boolean(e.conversation_id);
                    return (
                      <li key={e.id}>
                        <button
                          type="button"
                          disabled={!clickable}
                          onClick={() => {
                            if (e.conversation_id) onOpenConversation(Number(e.conversation_id));
                          }}
                          className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${eventToneClasses(copy.tone)} ${
                            clickable ? "hover:brightness-125" : "cursor-default"
                          }`}
                        >
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className="truncate text-[12px] font-bold">{copy.title}</span>
                              <span className="ml-auto shrink-0 text-[10px] font-medium opacity-70">{timeAgo(e.created_at)}</span>
                            </span>
                            {copy.body ? <span className="mt-0.5 block text-[11px] leading-relaxed opacity-80">{copy.body}</span> : null}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <p className="mb-2 mt-5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                <Activity className="h-3 w-3" /> Team activity
              </p>
              {(sync.activity || []).length === 0 ? (
                <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-4 text-center text-[11.5px] text-slate-500">No agent activity recorded yet.</p>
              ) : (
                <ul className="space-y-1">
                  {(sync.activity || [])
                    .filter((a) => !q || `${a.agentName} ${a.action} ${a.detail}`.toLowerCase().includes(q))
                    .map((a) => (
                      <li key={a.id} className="flex items-start gap-2.5 rounded-xl px-2 py-2 hover:bg-white/[0.03]">
                        <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(String(a.agentId || a.agentName))} text-[9.5px] font-bold text-white`}>
                          {initials(a.agentName)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11.5px] leading-snug text-slate-200">
                            <span className="font-semibold text-white">{a.agentName}</span> <span className="text-slate-400">{a.action.replace(/_/g, " ")}</span>
                          </span>
                          {a.detail ? <span className="mt-0.5 block truncate text-[10.5px] text-slate-500">{a.detail}</span> : null}
                        </span>
                        <span className="shrink-0 text-[10px] text-slate-500">{timeAgo(a.createdAt)}</span>
                      </li>
                    ))}
                </ul>
              )}
            </>
          )}
        </div>
      ) : null}

      {/* Team tab (admin only) */}
      {tab === "team" && isAdmin ? (
        <div className="rcw-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          {!sync ? (
            <ListSkeleton />
          ) : agents.length === 0 ? (
            <EmptyHint icon={ShieldCheck} title="No team members found" body="Agent accounts you create in the admin console will appear here." />
          ) : (
            <>
              <div className="mb-2 mt-1 flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Agents & admins</p>
                <p className="text-[10px] text-slate-500">{sync.stats.onlineAgents} online</p>
              </div>
              <ul className="space-y-1.5">
                {agents.map((a) => (
                  <li key={a.id} className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                    <div className="flex items-center gap-2.5">
                      <span className="relative shrink-0">
                        <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(String(a.id))} text-[11px] font-bold text-white`}>
                          {initials(a.name)}
                        </span>
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#04130f] ${
                            a.status !== "active" ? "bg-slate-600" : a.presence === "online" ? "bg-emerald-400" : a.presence === "away" ? "bg-amber-400" : "bg-slate-600"
                          }`}
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 truncate text-[12.5px] font-semibold text-white">
                          {a.name}
                          {a.id === me.id ? <span className="rounded bg-emerald-400/15 px-1 text-[9px] font-bold uppercase text-emerald-300">You</span> : null}
                        </p>
                        <p className="truncate text-[10.5px] text-slate-500">
                          {a.role === "admin" ? "Administrator" : "Support agent"} · @{a.username}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md border px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide ${
                          a.status !== "active"
                            ? "border-rose-400/25 bg-rose-400/10 text-rose-300"
                            : a.presence === "online"
                              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                              : a.presence === "away"
                                ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
                                : "border-white/10 bg-white/[0.05] text-slate-400"
                        }`}
                      >
                        {a.status !== "active" ? "Suspended" : a.presence}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
                      <div className="rounded-lg bg-white/[0.03] px-1 py-1.5">
                        <p className="text-[13px] font-bold leading-none text-emerald-300">{a.activeChats}</p>
                        <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">Active</p>
                      </div>
                      <div className="rounded-lg bg-white/[0.03] px-1 py-1.5">
                        <p className="text-[13px] font-bold leading-none text-cyan-300">{a.resolvedToday}</p>
                        <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">Resolved</p>
                      </div>
                      <div className="rounded-lg bg-white/[0.03] px-1 py-1.5">
                        <p className="text-[13px] font-bold leading-none text-violet-300">{a.messagesToday}</p>
                        <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-slate-500">Replies</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-slate-500">
                      <span className="flex items-center gap-1 truncate">
                        {a.currentView ? (
                          <>
                            <Headset className="h-3 w-3" /> {a.currentView}
                          </>
                        ) : (
                          <>&nbsp;</>
                        )}
                      </span>
                      <span className="shrink-0">Last seen {timeAgo(a.presenceLastSeen || a.lastActivity)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}

      {/* Footer summary */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/[0.07] px-3.5 py-2 text-[10px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {sync ? `${sync.stats.onlineVisitors} visitor${sync.stats.onlineVisitors === 1 ? "" : "s"} online` : "Connecting…"}
        </span>
        <span className="flex items-center gap-1.5">
          <Bot className="h-3 w-3" />
          {sync ? `${sync.settings.aiName} handling ${sync.stats.aiActive}` : ""}
        </span>
      </div>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-2 px-1 py-1.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex animate-pulse items-center gap-3 rounded-xl px-2 py-2.5">
          <div className="h-11 w-11 shrink-0 rounded-full bg-white/[0.05]" />
          <div className="flex-1 space-y-2">
            <div className="h-2.5 w-1/2 rounded bg-white/[0.06]" />
            <div className="h-2 w-3/4 rounded bg-white/[0.04]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyHint({ icon: Icon, title, body }: { icon: typeof Inbox; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-slate-500">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-[13px] font-semibold text-slate-200">{title}</p>
      <p className="mt-1 max-w-[230px] text-[11.5px] leading-relaxed text-slate-500">{body}</p>
    </div>
  );
}
