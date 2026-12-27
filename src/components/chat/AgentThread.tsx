"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bot,
  Check,
  CheckCheck,
  ChevronDown,
  HandHelping,
  Info,
  MessageSquareText,
  MoreVertical,
  PanelRightOpen,
  RotateCcw,
  Send,
  Sparkles,
  StickyNote,
  UserRound,
  X,
} from "lucide-react";
import type { AgentSummary, ConversationDetail } from "@/lib/chat/agent-service";
import type { AgentMessageView } from "@/lib/chat/service";
import { CANNED_REPLIES } from "@/lib/chat/knowledge-base";
import { AgentAiAssist } from "./AgentAiAssist";
import { avatarGradient, flagFor, fmtDay, fmtTime, initials, languageNative, pageLabel, statusLabel, timeAgo } from "./agent-ui";
import { statusChipClasses } from "./AgentConversationList";

export type ThreadAction = "claim" | "release_ai" | "release_waiting" | "close" | "reopen";

type Props = {
  me: { id: number; name: string; role: string };
  detail: ConversationDetail;
  agents: AgentSummary[];
  draft: string;
  onDraft: (value: string) => void;
  noteMode: boolean;
  onNoteMode: (value: boolean) => void;
  sending: boolean;
  actionBusy: boolean;
  onSend: () => void;
  onBack: () => void;
  onAction: (action: ThreadAction) => void;
  onAssign: (targetAgentId: number | null) => void;
  visitorPanelOpen: boolean;
  onToggleVisitorPanel: () => void;
  assistOpen: boolean;
  onToggleAssist: () => void;
  onInsertDraft: (text: string) => void;
  onCloseAssist: () => void;
};

export function AgentThread({
  me,
  detail,
  agents,
  draft,
  onDraft,
  noteMode,
  onNoteMode,
  sending,
  actionBusy,
  onSend,
  onBack,
  onAction,
  onAssign,
  visitorPanelOpen,
  onToggleVisitorPanel,
  assistOpen,
  onToggleAssist,
  onInsertDraft,
  onCloseAssist,
}: Props) {
  const conv = detail.conversation;
  const visitor = detail.visitor;
  const perms = detail.permissions;
  const isAdmin = perms.isAdmin;
  const visitorLabel = conv.visitor.name || conv.visitor.email || `Visitor ${conv.visitor.id.slice(0, 6)}`;
  const aiName = detail.settings.aiName || "AI assistant";

  const [menu, setMenu] = useState<"" | "more" | "canned" | "assign">("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const taRef = useRef<HTMLTextAreaElement | null>(null);
  const lastIdRef = useRef<number>(0);

  const messages = detail.messages;
  const lastMessageId = messages.length ? messages[messages.length - 1].id : 0;

  const grouped = useMemo(() => {
    const out: { day: string; items: AgentMessageView[] }[] = [];
    for (const m of messages) {
      const day = fmtDay(m.createdAt) || "Earlier";
      const last = out[out.length - 1];
      if (last && last.day === day) last.items.push(m);
      else out.push({ day, items: [m] });
    }
    return out;
  }, [messages]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const changed = lastIdRef.current !== lastMessageId;
    lastIdRef.current = lastMessageId;
    if (changed) el.scrollTop = el.scrollHeight;
  }, [lastMessageId, detail.visitorTyping, conv.id]);

  // Reset scroll when switching conversations.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
    setMenu("");
  }, [conv.id]);

  // Auto-grow composer.
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 150)}px`;
  }, [draft]);

  // Close popovers when clicking elsewhere / Escape.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu("");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  const canSend = Boolean(draft.trim()) && !sending && (perms.canReply || noteMode);
  const showNotice = (!perms.canReply && !noteMode) || (conv.status === "closed" && perms.canReply);
  const isWaiting = conv.status === "waiting" || conv.status === "ai";
  const canTakeOver = perms.canClaim && isWaiting && conv.assignedAgentId !== me.id;
  const onlineLabel = visitor.isOnline ? "Online now" : `Last seen ${timeAgo(visitor.lastSeenAt)}`;

  function pickCanned(body: string) {
    const text = body.replace(/\{agent\}/g, me.name.split(" ")[0] || me.name);
    const next = draft.trim() ? `${draft.replace(/\s+$/, "")}\n${text}` : text;
    onDraft(next);
    setMenu("");
    requestAnimationFrame(() => taRef.current?.focus());
  }

  function handleAssign(value: string) {
    setMenu("");
    if (value === "ai") onAssign(null);
    else onAssign(Number(value));
  }

  return (
    <div className="relative flex h-full min-h-0 w-full flex-col">
      {/* Header */}
      <div className="flex shrink-0 items-center gap-2 border-b border-white/[0.07] bg-[#04130f]/95 px-2.5 py-2.5 sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={onBack}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-white lg:hidden"
          aria-label="Back to conversations"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <span className="relative shrink-0">
          <span className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(conv.visitor.id)} text-[12px] font-bold text-white shadow-lg`}>
            {initials(visitorLabel)}
          </span>
          <span
            className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#04130f] ${visitor.isOnline ? "bg-emerald-400" : "bg-slate-600"}`}
            title={visitor.isOnline ? "Online now" : "Offline"}
          />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-[13.5px] font-bold text-white">{visitorLabel}</p>
            <span className="shrink-0 text-[12px] leading-none" title={languageNative(visitor.language)}>
              {flagFor(visitor.language)}
            </span>
            <span className={`shrink-0 rounded-md border px-1.5 py-px text-[9px] font-bold uppercase tracking-wide ${statusChipClasses(conv.status)}`}>
              {conv.status === "waiting" ? "Needs agent" : statusLabel(conv.status)}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-slate-400">
            <span className={visitor.isOnline ? "text-emerald-300" : ""}>{onlineLabel}</span>
            {visitor.siteName ? (
              <>
                <span className="text-slate-600">·</span>
                <span className="truncate text-violet-200/90" title={visitor.siteDomain ? `Connected website: ${visitor.siteDomain}` : "Connected website"}>
                  {visitor.siteName}
                </span>
              </>
            ) : null}
            <span className="text-slate-600">·</span>
            <span className="truncate">Viewing {pageLabel(visitor.currentPage)}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {canTakeOver ? (
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => onAction("claim")}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-400/15 px-2.5 text-[11.5px] font-bold text-emerald-200 transition hover:bg-emerald-400/25 disabled:opacity-50"
            >
              <HandHelping className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{conv.status === "waiting" ? "Take over" : "Join chat"}</span>
              <span className="sm:hidden">Join</span>
            </button>
          ) : null}

          {isAdmin ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => setMenu(menu === "assign" ? "" : "assign")}
                className="flex h-8 items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:text-white disabled:opacity-50"
                title="Assign this conversation"
              >
                <UserRound className="h-3.5 w-3.5" />
                <span className="max-w-[92px] truncate">{conv.assignedAgentName || aiName}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
              {menu === "assign" ? (
                <>
                  <button type="button" className="fixed inset-0 z-20 cursor-default" aria-label="Close" onClick={() => setMenu("")} />
                  <div className="rcw-scroll absolute right-0 top-full z-30 mt-1.5 max-h-[300px] w-[230px] overflow-y-auto rounded-xl border border-white/10 bg-[#071c16] p-1.5 shadow-2xl">
                    <p className="px-2 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-500">Assign to</p>
                    <button
                      type="button"
                      onClick={() => handleAssign("ai")}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[12px] transition hover:bg-white/[0.06] ${!conv.assignedAgentId ? "text-emerald-300" : "text-slate-200"}`}
                    >
                      <Bot className="h-3.5 w-3.5" />
                      <span className="flex-1 truncate">{aiName} (AI)</span>
                      {!conv.assignedAgentId ? <Check className="h-3.5 w-3.5" /> : null}
                    </button>
                    {agents
                      .filter((a) => a.status === "active")
                      .map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => handleAssign(String(a.id))}
                          className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[12px] transition hover:bg-white/[0.06] ${conv.assignedAgentId === a.id ? "text-emerald-300" : "text-slate-200"}`}
                        >
                          <span className={`h-2 w-2 shrink-0 rounded-full ${a.presence === "online" ? "bg-emerald-400" : a.presence === "away" ? "bg-amber-400" : "bg-slate-600"}`} />
                          <span className="flex-1 truncate">{a.name}</span>
                          {a.id === me.id ? <span className="text-[9px] font-bold uppercase text-slate-500">You</span> : null}
                          {conv.assignedAgentId === a.id ? <Check className="h-3.5 w-3.5" /> : null}
                        </button>
                      ))}
                  </div>
                </>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            onClick={onToggleVisitorPanel}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
              visitorPanelOpen ? "bg-emerald-400/15 text-emerald-300" : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
            }`}
            title="Visitor insights"
            aria-label="Toggle visitor insights"
          >
            <Info className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleAssist}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
              assistOpen ? "bg-emerald-400/15 text-emerald-300" : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
            }`}
            title="AI reply assistant"
            aria-label="Toggle AI reply assistant"
          >
            <Sparkles className="h-4 w-4" />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenu(menu === "more" ? "" : "more")}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${menu === "more" ? "bg-white/[0.08] text-white" : "text-slate-400 hover:bg-white/[0.06] hover:text-white"}`}
              title="More actions"
              aria-label="More actions"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menu === "more" ? (
              <>
                <button type="button" className="fixed inset-0 z-20 cursor-default" aria-label="Close" onClick={() => setMenu("")} />
                <div className="absolute right-0 top-full z-30 mt-1.5 w-[230px] rounded-xl border border-white/10 bg-[#071c16] p-1.5 shadow-2xl">
                  {perms.canRelease && conv.status === "assigned" ? (
                    <>
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => {
                          setMenu("");
                          onAction("release_ai");
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-slate-200 transition hover:bg-white/[0.06] disabled:opacity-50"
                      >
                        <Bot className="h-3.5 w-3.5 text-cyan-300" /> Return to {aiName} (AI)
                      </button>
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => {
                          setMenu("");
                          onAction("release_waiting");
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-slate-200 transition hover:bg-white/[0.06] disabled:opacity-50"
                      >
                        <PanelRightOpen className="h-3.5 w-3.5 text-amber-300" /> Send to waiting queue
                      </button>
                      <div className="my-1 h-px bg-white/[0.06]" />
                    </>
                  ) : null}
                  {conv.status === "closed" ? (
                    <button
                      type="button"
                      disabled={actionBusy || !perms.canClose}
                      onClick={() => {
                        setMenu("");
                        onAction("reopen");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-slate-200 transition hover:bg-white/[0.06] disabled:opacity-40"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-violet-300" /> Reopen conversation
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={actionBusy || !perms.canClose}
                      onClick={() => {
                        setMenu("");
                        onAction("close");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-slate-200 transition hover:bg-white/[0.06] disabled:opacity-40"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-300" /> Mark as resolved
                    </button>
                  )}
                  {conv.status !== "closed" && conv.assignedAgentId === me.id ? (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => {
                        setMenu("");
                        onAction("release_ai");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-slate-200 transition hover:bg-white/[0.06] disabled:opacity-50"
                    >
                      <Bot className="h-3.5 w-3.5 text-cyan-300" /> Return to {aiName} (AI)
                    </button>
                  ) : null}
                  {isAdmin && conv.status !== "closed" && conv.assignedAgentId === me.id ? (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => {
                        setMenu("");
                        onAction("release_waiting");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-slate-200 transition hover:bg-white/[0.06] disabled:opacity-50"
                    >
                      <PanelRightOpen className="h-3.5 w-3.5 text-amber-300" /> Send to waiting queue
                    </button>
                  ) : null}
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Context notice */}
      {showNotice ? (
        <div
          className={`flex shrink-0 items-center gap-2 border-b px-4 py-2 text-[11.5px] ${
            !perms.canReply ? "border-amber-400/20 bg-amber-400/[0.07] text-amber-200" : "border-white/[0.07] bg-white/[0.02] text-slate-400"
          }`}
        >
          {!perms.canReply ? (
            <>
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span>
                This chat is handled by <strong className="font-semibold text-amber-100">{conv.assignedAgentName || "another agent"}</strong>. You can add internal notes, or ask an administrator to reassign it to you.
              </span>
            </>
          ) : (
            <>
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>This conversation is resolved. Sending a reply will reopen it for the visitor.</span>
            </>
          )}
        </div>
      ) : null}

      {/* Messages */}
      <div ref={scrollRef} className="rcw-pattern rcw-scroll relative min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-5">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-slate-500">
              <MessageSquareText className="h-5 w-5" />
            </span>
            <p className="mt-3 text-[13px] font-semibold text-slate-200">No messages yet</p>
            <p className="mt-1 max-w-[260px] text-[11.5px] leading-relaxed text-slate-500">Send the first message to start helping {visitorLabel}.</p>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-3xl">
            {grouped.map((group) => (
              <div key={group.day}>
                <div className="my-3 flex items-center gap-3">
                  <span className="h-px flex-1 bg-white/[0.06]" />
                  <span className="rounded-full border border-white/[0.07] bg-[#04130f]/80 px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-500">{group.day}</span>
                  <span className="h-px flex-1 bg-white/[0.06]" />
                </div>
                <div className="space-y-2">
                  {group.items.map((m) => (
                    <MessageBubble key={m.id} m={m} me={me} aiName={aiName} visitorLang={visitor.language} visitorName={visitorLabel} />
                  ))}
                </div>
              </div>
            ))}

            {detail.visitorTyping ? (
              <div className="mt-2.5 flex items-end gap-2">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(conv.visitor.id)} text-[9.5px] font-bold text-white`}>
                  {initials(visitorLabel)}
                </span>
                <span className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-white/[0.07] bg-[#0a1f19] px-3.5 py-3">
                  <span className="rcw-dot h-1.5 w-1.5 rounded-full bg-slate-400" />
                  <span className="rcw-dot h-1.5 w-1.5 rounded-full bg-slate-400" style={{ animationDelay: "0.15s" }} />
                  <span className="rcw-dot h-1.5 w-1.5 rounded-full bg-slate-400" style={{ animationDelay: "0.3s" }} />
                  <span className="ml-1.5 text-[10.5px] text-slate-400">{visitorLabel.split(" ")[0]} is typing…</span>
                </span>
              </div>
            ) : null}
            <div className="h-1" />
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="relative shrink-0 border-t border-white/[0.07] bg-[#04130f] px-3 pb-2.5 pt-2.5 sm:px-4">
        {assistOpen ? (
          <div className="absolute bottom-full left-2 right-2 z-40 mb-2 sm:left-auto sm:right-4 sm:w-[390px]">
            <AgentAiAssist conversationId={conv.id} draft={draft} onInsert={onInsertDraft} onClose={onCloseAssist} />
          </div>
        ) : null}

        {noteMode ? (
          <div className="mb-2 flex items-center gap-2 rounded-lg border border-amber-400/25 bg-amber-400/[0.08] px-3 py-1.5 text-[11px] font-semibold text-amber-200">
            <StickyNote className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1">Internal note mode — only agents and admins can see this. The visitor will never receive it.</span>
            <button type="button" onClick={() => onNoteMode(false)} className="rounded p-0.5 text-amber-200/70 hover:text-amber-100" aria-label="Turn off internal note mode">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        <div
          className={`mx-auto flex w-full max-w-3xl items-end gap-1.5 rounded-2xl border px-1.5 py-1.5 transition sm:gap-2 sm:px-2 ${
            noteMode
              ? "border-amber-400/35 bg-amber-400/[0.05]"
              : "border-white/[0.09] bg-white/[0.03] focus-within:border-emerald-400/40 focus-within:bg-white/[0.045]"
          }`}
        >
          {/* Canned replies */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenu(menu === "canned" ? "" : "canned")}
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                menu === "canned" ? "bg-emerald-400/15 text-emerald-300" : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
              }`}
              title="Canned replies"
              aria-label="Canned replies"
            >
              <MessageSquareText className="h-[18px] w-[18px]" />
            </button>
            {menu === "canned" ? (
              <>
                <button type="button" className="fixed inset-0 z-20 cursor-default" aria-label="Close" onClick={() => setMenu("")} />
                <div className="rcw-scroll absolute bottom-full left-0 z-30 mb-2 max-h-[330px] w-[290px] overflow-y-auto rounded-2xl border border-white/10 bg-[#071c16] p-1.5 shadow-2xl sm:w-[330px]">
                  <p className="px-2 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-500">Canned replies · click to insert</p>
                  {CANNED_REPLIES.map((c) => (
                    <button
                      key={c.title}
                      type="button"
                      onClick={() => pickCanned(c.body)}
                      className="block w-full rounded-xl px-2.5 py-2 text-left transition hover:bg-white/[0.06]"
                    >
                      <span className="block text-[11.5px] font-bold text-emerald-300">{c.title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-slate-400">{c.body}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <textarea
            ref={taRef}
            value={draft}
            rows={1}
            onChange={(e) => onDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (canSend) onSend();
              }
            }}
            placeholder={noteMode ? "Write an internal note for your team…" : `Reply to ${visitorLabel.split(" ")[0]}…`}
            className="rcw-scroll max-h-[150px] min-h-[36px] flex-1 resize-none bg-transparent px-1.5 py-2 text-[13px] leading-relaxed text-slate-100 outline-none placeholder:text-slate-500"
            aria-label="Message"
          />

          <button
            type="button"
            onClick={() => onNoteMode(!noteMode)}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
              noteMode ? "bg-amber-400/20 text-amber-300" : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
            }`}
            title="Internal note (never visible to the visitor)"
            aria-label="Toggle internal note"
          >
            <StickyNote className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            disabled={!canSend}
            onClick={onSend}
            className={`flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-[12px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              noteMode ? "bg-amber-400 text-[#1c1200] hover:bg-amber-300" : "bg-emerald-400 text-[#03110f] hover:bg-emerald-300"
            }`}
            title="Send message"
            aria-label="Send message"
          >
            {sending ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <Send className="h-4 w-4" />}
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>

        <div className="mx-auto mt-1.5 flex w-full max-w-3xl items-center justify-between gap-2 px-1 text-[10px] text-slate-500">
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            {noteMode ? (
              <>Internal note · invisible to the visitor</>
            ) : (
              <>
                Replying as <span className="font-semibold text-slate-400">{me.name}</span>
                {visitor.language !== "en" ? (
                  <>
                    <span className="text-slate-600">·</span>
                    <span className="truncate">auto-translated to {languageNative(visitor.language)}</span>
                  </>
                ) : null}
              </>
            )}
          </span>
          <span className="hidden shrink-0 sm:inline">Enter to send · Shift+Enter for a new line</span>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({
  m,
  me,
  aiName,
  visitorLang,
  visitorName,
}: {
  m: AgentMessageView;
  me: { id: number; name: string };
  aiName: string;
  visitorLang: string;
  visitorName: string;
}) {
  if (m.senderType === "system") {
    const meta = (m.meta || {}) as Record<string, unknown>;
    const amber = meta.event === "handoff" || meta.event === "closed" || meta.event === "released_to_ai";
    return (
      <div className="flex justify-center px-2 py-1">
        <span
          className={`max-w-[92%] rounded-full border px-3 py-1.5 text-center text-[10.5px] leading-relaxed ${
            amber ? "border-amber-400/20 bg-amber-400/[0.07] text-amber-200/90" : "border-white/[0.07] bg-[#04130f]/70 text-slate-400"
          }`}
        >
          {m.englishText}
          <span className="ml-1.5 text-[9.5px] opacity-60">{fmtTime(m.createdAt)}</span>
        </span>
      </div>
    );
  }

  const isVisitor = m.senderType === "visitor";
  const isNote = m.senderType === "note";
  const isAi = m.senderType === "ai";
  const isAgent = m.senderType === "agent";
  const label = isVisitor ? visitorName : isAi ? aiName : isAgent ? m.senderName || me.name : m.senderName || me.name;

  const primary = isVisitor ? m.englishText || m.content : m.content || m.englishText;
  const visitorOriginal = isVisitor && m.content && m.content.trim() !== primary.trim() ? m.content : "";
  const visitorVersion = !isVisitor && !isNote && m.translated && m.visitorText && m.visitorText.trim() !== primary.trim() ? m.visitorText : "";

  const avatarSeed = isVisitor ? visitorName : isAi ? "ai-assistant" : label;
  const rowAlign = isVisitor ? "justify-start" : "justify-end";
  const bubbleTone = isNote
    ? "border-amber-400/30 bg-amber-400/[0.08] text-amber-50"
    : isVisitor
      ? "border-white/[0.08] bg-[#0b211b] text-slate-100"
      : isAi
        ? "border-cyan-400/20 bg-[#082029] text-slate-100"
        : "border-emerald-400/20 bg-[#0a2a20] text-slate-50";
  const radius = isVisitor ? "rounded-2xl rounded-bl-md" : "rounded-2xl rounded-br-md";

  return (
    <div className={`flex items-end gap-2 ${rowAlign}`}>
      {isVisitor ? (
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(avatarSeed)} text-[9.5px] font-bold text-white`}>
          {initials(visitorName)}
        </span>
      ) : null}

      <div className={`max-w-[86%] sm:max-w-[74%] ${isVisitor ? "items-start" : "items-end"} flex flex-col`}>
        <div className="mb-0.5 flex items-center gap-1.5 px-1 text-[9.5px] font-semibold text-slate-500">
          {isNote ? (
            <span className="flex items-center gap-1 text-amber-300">
              <StickyNote className="h-2.5 w-2.5" /> Internal note
            </span>
          ) : isAi ? (
            <span className="flex items-center gap-1 text-cyan-300">
              <Sparkles className="h-2.5 w-2.5" /> {aiName} · AI
            </span>
          ) : isAgent ? (
            <span className="text-emerald-300">{label}</span>
          ) : (
            <span className="text-slate-400">{label}</span>
          )}
        </div>

        <div className={`border px-3.5 py-2.5 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.9)] ${bubbleTone} ${radius}`}>
          <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed">{primary}</p>

          {visitorOriginal ? (
            <div className="mt-2 border-t border-white/[0.08] pt-2">
              <p className="mb-0.5 flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wide text-slate-500">
                <span>{flagFor(visitorLang)}</span> Original · {languageNative(visitorLang)}
              </p>
              <p className="whitespace-pre-wrap break-words text-[12px] leading-relaxed text-slate-400">{visitorOriginal}</p>
            </div>
          ) : null}

          {visitorVersion ? (
            <div className="mt-2 border-t border-white/[0.08] pt-2">
              <p className="mb-0.5 flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wide text-slate-500">
                <span>{flagFor(visitorLang)}</span> Visitor sees · {languageNative(visitorLang)}
              </p>
              <p className="whitespace-pre-wrap break-words text-[12px] leading-relaxed text-slate-300/90">{visitorVersion}</p>
            </div>
          ) : null}

          {m.translationError && !isNote ? (
            <p className="mt-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-2 py-1 text-[10px] font-semibold text-amber-200">
              Auto-translation failed — the visitor received your English text.
            </p>
          ) : null}

          <div className={`mt-1.5 flex items-center gap-1 text-[9.5px] ${isNote ? "text-amber-200/60" : "text-slate-500"} ${isVisitor ? "" : "justify-end"}`}>
            <span>{fmtTime(m.createdAt)}</span>
            {m.id < 0 ? <span className="text-slate-500">sending…</span> : null}
            {isAgent && m.id > 0 ? (
              m.readAt ? (
                <CheckCheck className="h-3 w-3 text-cyan-400" aria-label="Read" />
              ) : m.deliveredAt ? (
                <CheckCheck className="h-3 w-3 text-slate-400" aria-label="Delivered" />
              ) : (
                <Check className="h-3 w-3 text-slate-500" aria-label="Sent" />
              )
            ) : null}
          </div>
        </div>
      </div>

      {!isVisitor ? (
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${
            isNote ? "from-amber-400 to-orange-600" : isAi ? "from-cyan-400 to-sky-600" : avatarGradient(avatarSeed)
          } text-[9.5px] font-bold text-white`}
          title={isNote ? "Internal note" : label}
        >
          {isNote ? <StickyNote className="h-3 w-3" /> : isAi ? <Sparkles className="h-3 w-3" /> : initials(label)}
        </span>
      ) : null}
    </div>
  );
}
