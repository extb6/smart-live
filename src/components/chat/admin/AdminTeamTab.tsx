"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Edit3,
  Loader2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { ActivityItem, AgentSummary } from "@/lib/chat/agent-service";
import { avatarGradient, fmtDateTime, initials, timeAgo } from "../agent-ui";
import { Field, NoticeBar, SectionCard, inputClass, selectClass, useNotice } from "./ui";

type Props = { admin: { id: number; name: string; role: string } };

type CreateDraft = { name: string; username: string; email: string; password: string; role: "agent" | "admin" };
const EMPTY_DRAFT: CreateDraft = { name: "", username: "", email: "", password: "", role: "agent" };

type EditDraft = { id: number; name: string; username: string; email: string; status: "active" | "suspended"; password: string; role: string };

export function AdminTeamTab({ admin }: Props) {
  const { notice, showNotice } = useNotice();
  const [agents, setAgents] = useState<AgentSummary[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [draft, setDraft] = useState<CreateDraft>(EMPTY_DRAFT);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<EditDraft | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/chat/agent/sync?view=team", { cache: "no-store", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setAgents((data.agents || []) as AgentSummary[]);
        setActivity((data.activity || []) as ActivityItem[]);
        setLoadError("");
      } else {
        setLoadError(data?.error || "Unable to load the team.");
      }
    } catch {
      setLoadError("Unable to load the team. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible" && !editing) void refresh(true);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [refresh, editing]);

  async function createAgent(e: React.FormEvent) {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/chat/admin/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        showNotice("error", data?.error || "Unable to create the account.");
        return;
      }
      showNotice("success", `${data.agent?.name || "The new account"} can now sign in at /agent with ${draft.email}.`);
      setDraft(EMPTY_DRAFT);
      void refresh(true);
    } catch {
      showNotice("error", "Unable to create the account right now.");
    } finally {
      setCreating(false);
    }
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || savingEdit) return;
    setSavingEdit(true);
    try {
      const payload: Record<string, unknown> = {
        id: editing.id,
        name: editing.name,
        username: editing.username,
        email: editing.email,
        status: editing.status,
      };
      if (editing.password) payload.password = editing.password;
      const res = await fetch("/api/chat/admin/agents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        showNotice("error", data?.error || "Unable to update the account.");
        return;
      }
      showNotice("success", `${data.agent?.name || editing.name} was updated.`);
      setEditing(null);
      void refresh(true);
    } catch {
      showNotice("error", "Unable to update the account right now.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function toggleStatus(agent: AgentSummary) {
    if (busyId) return;
    const next = agent.status === "active" ? "suspended" : "active";
    setBusyId(agent.id);
    try {
      const res = await fetch("/api/chat/admin/agents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id: agent.id, status: next }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        showNotice("error", data?.error || "Unable to update the account.");
        return;
      }
      showNotice("success", next === "suspended" ? `${agent.name} was suspended and signed out of the agent app.` : `${agent.name} can sign in again.`);
      void refresh(true);
    } catch {
      showNotice("error", "Unable to update the account right now.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteAgent(agent: AgentSummary) {
    if (busyId) return;
    setBusyId(agent.id);
    try {
      const res = await fetch(`/api/chat/admin/agents?id=${agent.id}`, { method: "DELETE", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        showNotice("error", data?.error || "Unable to delete the account.");
        return;
      }
      showNotice("success", `${agent.name} was deleted. Open chats were returned to the waiting queue.`);
      setConfirmDeleteId(null);
      void refresh(true);
    } catch {
      showNotice("error", "Unable to delete the account right now.");
    } finally {
      setBusyId(null);
    }
  }

  const activeAgents = agents.filter((a) => a.role === "agent").length;
  const onlineCount = agents.filter((a) => a.status === "active" && a.presence !== "offline").length;

  return (
    <div className="space-y-4">
      <NoticeBar notice={notice} />

      <div className="grid gap-4 xl:grid-cols-[1fr_350px]">
        <div className="space-y-4">
          <SectionCard
            title="Team members"
            description={`${agents.length} account${agents.length === 1 ? "" : "s"} · ${activeAgents} support agent${activeAgents === 1 ? "" : "s"} · ${onlineCount} online right now`}
            icon={Users}
            right={
              <button
                type="button"
                onClick={() => void refresh()}
                className="flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
              </button>
            }
          >
            {loadError ? <p className="mb-3 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-[12px] text-rose-200">{loadError}</p> : null}
            {loading && agents.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-10 text-[12px] text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading team…
              </div>
            ) : agents.length === 0 ? (
              <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-8 text-center text-[12px] text-slate-400">No agent accounts yet. Create the first one using the form on the right.</p>
            ) : (
              <ul className="space-y-2">
                {agents.map((a) => {
                  const isSelf = a.id === admin.id;
                  const suspended = a.status !== "active";
                  return (
                    <li key={a.id} className={`rounded-xl border p-3.5 transition ${suspended ? "border-rose-400/15 bg-rose-400/[0.025]" : "border-white/[0.07] bg-white/[0.025]"}`}>
                      <div className="flex flex-wrap items-start gap-3">
                        <span className="relative shrink-0">
                          <span className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(String(a.id))} text-[12.5px] font-bold text-white`}>
                            {initials(a.name)}
                          </span>
                          <span
                            className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#06120f] ${
                              suspended ? "bg-slate-600" : a.presence === "online" ? "bg-emerald-400" : a.presence === "away" ? "bg-amber-400" : "bg-slate-600"
                            }`}
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-[13px] font-bold text-white">{a.name}</p>
                            <span
                              className={`rounded-md border px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide ${
                                a.role === "admin" ? "border-violet-400/30 bg-violet-400/10 text-violet-300" : "border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-300"
                              }`}
                            >
                              {a.role === "admin" ? "Admin" : "Agent"}
                            </span>
                            {isSelf ? <span className="rounded-md bg-emerald-400/15 px-1.5 py-px text-[9.5px] font-bold uppercase text-emerald-300">You</span> : null}
                            <span
                              className={`rounded-md border px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide ${
                                suspended
                                  ? "border-rose-400/30 bg-rose-400/10 text-rose-300"
                                  : a.presence === "online"
                                    ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                                    : a.presence === "away"
                                      ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
                                      : "border-white/10 bg-white/[0.04] text-slate-400"
                              }`}
                            >
                              {suspended ? "Suspended" : a.presence}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11.5px] text-slate-400">
                            @{a.username} · {a.email}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-slate-500">
                            <span>
                              <strong className="font-bold text-emerald-300">{a.activeChats}</strong> active chat{a.activeChats === 1 ? "" : "s"}
                            </span>
                            <span>
                              <strong className="font-bold text-cyan-300">{a.resolvedToday}</strong> resolved today
                            </span>
                            <span>
                              <strong className="font-bold text-violet-300">{a.messagesToday}</strong> replies today
                            </span>
                            <span>Last seen {a.presenceLastSeen ? timeAgo(a.presenceLastSeen) : "never"}</span>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing({ id: a.id, name: a.name, username: a.username, email: a.email, status: suspended ? "suspended" : "active", password: "", role: a.role })}
                            className="flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
                            title="Edit account"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>
                          {!(a.role === "admin" && !isSelf) && !isSelf ? (
                            <button
                              type="button"
                              disabled={busyId === a.id}
                              onClick={() => void toggleStatus(a)}
                              className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition disabled:opacity-50 ${
                                suspended
                                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200 hover:bg-emerald-400/20"
                                  : "border-amber-400/25 bg-amber-400/[0.08] text-amber-200 hover:bg-amber-400/15"
                              }`}
                              title={suspended ? "Reactivate account" : "Suspend account"}
                            >
                              {busyId === a.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : suspended ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                              {suspended ? "Activate" : "Suspend"}
                            </button>
                          ) : null}
                          {a.role === "agent" && !isSelf ? (
                            confirmDeleteId === a.id ? (
                              <span className="flex items-center gap-1.5 rounded-lg border border-rose-400/35 bg-rose-400/10 px-2 py-1">
                                <span className="text-[10.5px] font-semibold text-rose-200">Delete?</span>
                                <button type="button" disabled={busyId === a.id} onClick={() => void deleteAgent(a)} className="rounded-md bg-rose-500 px-2 py-1 text-[10.5px] font-bold text-white transition hover:bg-rose-400 disabled:opacity-50">
                                  {busyId === a.id ? "…" : "Yes"}
                                </button>
                                <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-md bg-white/10 px-2 py-1 text-[10.5px] font-bold text-slate-200 transition hover:bg-white/20">
                                  No
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(a.id)}
                                className="flex h-8 items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-400/[0.06] px-2.5 text-[11px] font-semibold text-rose-300 transition hover:bg-rose-400/15"
                                title="Delete agent account"
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                              </button>
                            )
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-3 text-[10.5px] leading-relaxed text-slate-500">
              Agents sign in at <span className="font-mono text-slate-400">/login</span> and land in the agent workspace at <span className="font-mono text-slate-400">/agent</span>. Suspending an account signs the agent out of all devices and removes push subscriptions. Deleting an agent returns their open chats to the waiting queue.
            </p>
          </SectionCard>

          <SectionCard title="Recent team activity" description="Every claim, reply, reassignment and account change is logged here." icon={Activity}>
            {activity.length === 0 ? (
              <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-6 text-center text-[12px] text-slate-400">No activity recorded yet.</p>
            ) : (
              <ul className="rcw-scroll max-h-[360px] space-y-1 overflow-y-auto pr-1">
                {activity.map((a) => (
                  <li key={a.id} className="flex items-start gap-2.5 rounded-xl px-2 py-2 transition hover:bg-white/[0.03]">
                    <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(String(a.agentId || a.agentName))} text-[9.5px] font-bold text-white`}>
                      {initials(a.agentName)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11.5px] leading-snug text-slate-200">
                        <span className="font-semibold text-white">{a.agentName}</span> <span className="text-slate-400">{a.action.replace(/_/g, " ")}</span>
                      </span>
                      {a.detail ? <span className="mt-0.5 block truncate text-[10.5px] text-slate-500">{a.detail}</span> : null}
                    </span>
                    <span className="shrink-0 text-[10px] text-slate-500" title={fmtDateTime(a.createdAt)}>
                      {timeAgo(a.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        {/* Create form */}
        <div className="space-y-4">
          <SectionCard title="Add team member" description="Create a support agent or administrator account." icon={UserPlus} className="xl:sticky xl:top-4">
            <form onSubmit={createAgent} className="space-y-3">
              <Field label="Full name">
                <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={inputClass} placeholder="e.g. Alex Morgan" required maxLength={80} />
              </Field>
              <Field label="Username" hint="3–20 characters: lowercase letters, numbers and underscore.">
                <input
                  value={draft.username}
                  onChange={(e) => setDraft({ ...draft, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })}
                  className={inputClass}
                  placeholder="alex_morgan"
                  required
                  maxLength={20}
                />
              </Field>
              <Field label="Email">
                <input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className={inputClass} placeholder="alex@recoverly.live" required />
              </Field>
              <Field label="Temporary password" hint="At least 8 characters. Share it securely; the agent can sign in at /login.">
                <input type="text" value={draft.password} onChange={(e) => setDraft({ ...draft, password: e.target.value })} className={inputClass} placeholder="Minimum 8 characters" required minLength={8} autoComplete="new-password" />
              </Field>
              <Field label="Role">
                <select value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value === "admin" ? "admin" : "agent" })} className={selectClass}>
                  <option value="agent">Support agent — agent workspace only</option>
                  <option value="admin">Administrator — agent workspace + admin console</option>
                </select>
              </Field>
              <button
                type="submit"
                disabled={creating}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 text-[12.5px] font-bold text-[#03110f] transition hover:bg-emerald-300 disabled:opacity-50"
              >
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {creating ? "Creating account…" : "Create account"}
              </button>
              <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-slate-500">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/70" />
                New accounts are email-verified and active immediately. They only see the live chat workspace — never customer funds, deposits or admin settings.
              </p>
            </form>
          </SectionCard>
        </div>
      </div>

      {/* Edit modal */}
      {editing ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm" aria-label="Close edit dialog" onClick={() => setEditing(null)} />
          <form onSubmit={saveEdit} className="relative w-full max-w-[440px] rounded-2xl border border-white/10 bg-[#061813] p-5 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[15px] font-bold text-white">Edit team member</h3>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {editing.role === "admin" ? "Administrator account" : "Support agent account"} · ID {editing.id}
                </p>
              </div>
              <button type="button" onClick={() => setEditing(null)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-white" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <Field label="Full name">
                <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className={inputClass} required maxLength={80} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Username">
                  <input
                    value={editing.username}
                    onChange={(e) => setEditing({ ...editing, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })}
                    className={inputClass}
                    required
                    maxLength={20}
                  />
                </Field>
                <Field label="Status">
                  <select
                    value={editing.status}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value === "suspended" ? "suspended" : "active" })}
                    className={selectClass}
                    disabled={editing.id === admin.id}
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </Field>
              </div>
              <Field label="Email">
                <input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className={inputClass} required />
              </Field>
              <Field label="New password (optional)" hint="Leave blank to keep the current password. Minimum 8 characters.">
                <input type="text" value={editing.password} onChange={(e) => setEditing({ ...editing, password: e.target.value })} className={inputClass} placeholder="Leave blank to keep current" autoComplete="new-password" />
              </Field>
            </div>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="h-10 flex-1 rounded-xl border border-white/[0.1] bg-white/[0.03] text-[12.5px] font-bold text-slate-300 transition hover:bg-white/[0.07]">
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 text-[12.5px] font-bold text-[#03110f] transition hover:bg-emerald-300 disabled:opacity-50">
                {savingEdit ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {savingEdit ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
