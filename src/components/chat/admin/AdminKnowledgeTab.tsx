"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  ExternalLink,
  FilePlus2,
  Library,
  Link2,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { KnowledgeRow } from "@/lib/chat/admin-service";
import { Field, NoticeBar, SwitchRow, inputClass, textareaClass, useNotice } from "./ui";

type BuiltinRow = {
  id: string;
  title: string;
  category: string;
  question: string;
  keywords: string;
  answer: string;
  links: { label: string; href: string }[];
  builtin: boolean;
};

type Editor = {
  id?: number;
  title: string;
  category: string;
  question: string;
  keywords: string;
  answer: string;
  linksText: string;
  status: boolean;
  sort: number;
};

const EMPTY_EDITOR: Editor = { title: "", category: "General", question: "", keywords: "", answer: "", linksText: "", status: true, sort: 0 };

const CATEGORY_SUGGESTIONS = ["General", "Account", "Deposits", "Withdrawals", "Plans", "Trading", "Bots", "Staking", "Mining", "Referrals", "KYC & Security", "Recovery"];

export function AdminKnowledgeTab() {
  const { notice, showNotice } = useNotice();
  const [custom, setCustom] = useState<KnowledgeRow[]>([]);
  const [builtin, setBuiltin] = useState<BuiltinRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [subtab, setSubtab] = useState<"custom" | "builtin">("custom");
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [openBuiltin, setOpenBuiltin] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/chat/admin/knowledge", { cache: "no-store", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setCustom((data.custom || []) as KnowledgeRow[]);
        setBuiltin((data.builtin || []) as BuiltinRow[]);
        setLoadError("");
      } else {
        setLoadError(data?.error || "Unable to load the knowledge base.");
      }
    } catch {
      setLoadError("Unable to load the knowledge base. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const q = query.trim().toLowerCase();

  const filteredCustom = useMemo(() => {
    if (!q) return custom;
    return custom.filter((r) => `${r.title} ${r.category} ${r.question} ${r.keywords} ${r.answer}`.toLowerCase().includes(q));
  }, [custom, q]);

  const filteredBuiltin = useMemo(() => {
    if (!q) return builtin;
    return builtin.filter((r) => `${r.title} ${r.category} ${r.question} ${r.keywords} ${r.answer}`.toLowerCase().includes(q));
  }, [builtin, q]);

  function openNew() {
    setEditor({ ...EMPTY_EDITOR });
    setSubtab("custom");
  }

  function openEdit(row: KnowledgeRow) {
    setEditor({
      id: row.id,
      title: row.title,
      category: row.category,
      question: row.question,
      keywords: row.keywords,
      answer: row.answer,
      linksText: (row.links || []).map((l) => `${l.label} | ${l.href}`).join("\n"),
      status: row.status,
      sort: row.sort,
    });
    setSubtab("custom");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editor || saving) return;
    if (!editor.title.trim() || !editor.answer.trim()) {
      showNotice("error", "A title and an answer are required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/chat/admin/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          id: editor.id,
          title: editor.title,
          category: editor.category,
          question: editor.question,
          keywords: editor.keywords,
          answer: editor.answer,
          links: editor.linksText,
          status: editor.status,
          sort: Number(editor.sort) || 0,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        showNotice("error", data?.error || "Unable to save the article.");
        return;
      }
      if (Array.isArray(data.custom)) setCustom(data.custom as KnowledgeRow[]);
      showNotice("success", editor.id ? "Article updated. The AI will use the new answer immediately." : "Article published. The AI can now use it in visitor replies.");
      setEditor(null);
    } catch {
      showNotice("error", "Unable to save the article right now.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: KnowledgeRow) {
    if (busyId) return;
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/chat/admin/knowledge?id=${row.id}`, { method: "DELETE", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        showNotice("error", data?.error || "Unable to delete the article.");
        return;
      }
      if (Array.isArray(data.custom)) setCustom(data.custom as KnowledgeRow[]);
      if (editor?.id === row.id) setEditor(null);
      setConfirmId(null);
      showNotice("success", `“${row.title}” was deleted.`);
    } catch {
      showNotice("error", "Unable to delete the article right now.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <NoticeBar notice={notice} />

      <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.05] px-4 py-3 text-[11.5px] leading-relaxed text-emerald-50/85">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
        <p>
          <strong className="font-bold text-emerald-200">Public knowledge only.</strong> The AI answers visitors from the built-in answers below, your custom articles and live platform data (fees, plans, limits, payment methods). Admin tools, back-office screens and staff workflows are never part of the knowledge base and the assistant is instructed never to mention them. Avoid adding internal procedures or anything a visitor should not see.
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-1.5">
          <button
            type="button"
            onClick={() => setSubtab("custom")}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-bold transition ${subtab === "custom" ? "bg-emerald-400/15 text-emerald-200" : "text-slate-400 hover:text-white"}`}
          >
            <Library className="h-3.5 w-3.5" /> Custom articles
            <span className="rounded-full bg-white/[0.07] px-1.5 py-px text-[10px] font-bold text-slate-300">{custom.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubtab("builtin")}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-bold transition ${subtab === "builtin" ? "bg-emerald-400/15 text-emerald-200" : "text-slate-400 hover:text-white"}`}
          >
            <BookOpen className="h-3.5 w-3.5" /> Built-in answers
            <span className="rounded-full bg-white/[0.07] px-1.5 py-px text-[10px] font-bold text-slate-300">{builtin.length}</span>
          </button>
        </div>

        <div className="flex flex-1 items-center gap-2 lg:max-w-[520px]">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, questions, keywords or answers…"
              className={`${inputClass} pl-9`}
              aria-label="Search knowledge base"
            />
          </div>
          <button
            type="button"
            onClick={() => void load()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-300 transition hover:border-white/20 hover:text-white"
            title="Reload knowledge base"
            aria-label="Reload knowledge base"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={openNew}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 text-[12px] font-bold text-[#03110f] transition hover:bg-emerald-300"
          >
            <Plus className="h-4 w-4" /> New article
          </button>
        </div>
      </div>

      {loadError ? <p className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2.5 text-[12px] text-rose-200">{loadError}</p> : null}

      {loading && custom.length === 0 && builtin.length === 0 ? (
        <div className="flex items-center justify-center gap-2 py-16 text-[12px] text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading knowledge base…
        </div>
      ) : subtab === "custom" ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_430px]">
          {/* Custom list */}
          <div className="space-y-3">
            {filteredCustom.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.015] px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-slate-500">
                  <FilePlus2 className="h-5 w-5" />
                </span>
                <p className="mt-3 text-[13px] font-bold text-slate-200">{q ? "No custom articles match your search" : "No custom articles yet"}</p>
                <p className="mt-1 max-w-[320px] text-[11.5px] leading-relaxed text-slate-500">
                  {q ? "Try a different keyword." : "Add an article for a question visitors ask often. The AI will use it — in every language — alongside the built-in answers."}
                </p>
                {!q ? (
                  <button type="button" onClick={openNew} className="mt-4 flex h-9 items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 text-[12px] font-bold text-[#03110f] transition hover:bg-emerald-300">
                    <Plus className="h-4 w-4" /> Write the first article
                  </button>
                ) : null}
              </div>
            ) : (
              filteredCustom.map((row) => (
                <article key={row.id} className={`rounded-2xl border p-4 transition ${editor?.id === row.id ? "border-emerald-400/35 bg-emerald-400/[0.045]" : "border-white/[0.07] bg-white/[0.02]"}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border border-cyan-400/25 bg-cyan-400/[0.08] px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide text-cyan-300">{row.category}</span>
                        <span className={`rounded-md border px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide ${row.status ? "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-300" : "border-white/10 bg-white/[0.04] text-slate-400"}`}>
                          {row.status ? "Active" : "Hidden"}
                        </span>
                        <span className="text-[10px] text-slate-500">Sort {row.sort}</span>
                      </div>
                      <h3 className="mt-1.5 text-[13.5px] font-bold text-white">{row.title}</h3>
                      {row.question ? <p className="mt-0.5 text-[11.5px] italic text-slate-400">“{row.question}”</p> : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      {confirmId === row.id ? (
                        <span className="flex items-center gap-1 rounded-lg border border-rose-400/35 bg-rose-400/10 px-1.5 py-1">
                          <button type="button" disabled={busyId === row.id} onClick={() => void remove(row)} className="rounded-md bg-rose-500 px-2 py-1 text-[10.5px] font-bold text-white transition hover:bg-rose-400 disabled:opacity-50">
                            {busyId === row.id ? "…" : "Delete"}
                          </button>
                          <button type="button" onClick={() => setConfirmId(null)} className="rounded-md bg-white/10 px-2 py-1 text-[10.5px] font-bold text-slate-200 transition hover:bg-white/20">
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmId(row.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-400/20 bg-rose-400/[0.06] text-rose-300 transition hover:bg-rose-400/15"
                          title="Delete article"
                          aria-label={`Delete ${row.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-[12px] leading-relaxed text-slate-300">{row.answer}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-500">
                    {row.keywords ? (
                      <span className="flex min-w-0 items-center gap-1">
                        <Sparkles className="h-3 w-3 shrink-0 text-emerald-400/70" />
                        <span className="truncate">{row.keywords}</span>
                      </span>
                    ) : null}
                    {row.links?.length ? (
                      <span className="flex items-center gap-1">
                        <Link2 className="h-3 w-3" /> {row.links.length} link{row.links.length === 1 ? "" : "s"}
                      </span>
                    ) : null}
                    <span className="ml-auto">Updated {new Date(row.updatedAt).toLocaleDateString()}</span>
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Editor */}
          <div>
            <div className="xl:sticky xl:top-4">
              {editor ? (
                <form onSubmit={save} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-[13.5px] font-bold text-white">{editor.id ? "Edit article" : "New article"}</h2>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">Visitors never see this editor — they only receive the answer, translated into their language.</p>
                    </div>
                    <button type="button" onClick={() => setEditor(null)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-white" aria-label="Close editor">
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <Field label="Title">
                      <input value={editor.title} onChange={(e) => setEditor({ ...editor, title: e.target.value })} className={inputClass} placeholder="e.g. How long do card deposits take?" maxLength={160} required />
                    </Field>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Category">
                        <input value={editor.category} onChange={(e) => setEditor({ ...editor, category: e.target.value })} className={inputClass} list="rc-kb-categories" maxLength={60} placeholder="General" />
                        <datalist id="rc-kb-categories">
                          {CATEGORY_SUGGESTIONS.map((c) => (
                            <option key={c} value={c} />
                          ))}
                        </datalist>
                      </Field>
                      <Field label="Sort order" hint="Lower numbers are checked first.">
                        <input type="number" value={editor.sort} onChange={(e) => setEditor({ ...editor, sort: Number(e.target.value) || 0 })} className={inputClass} />
                      </Field>
                    </div>
                    <Field label="Visitor question / example phrasing" hint="Optional. Helps the AI recognise the intent.">
                      <input value={editor.question} onChange={(e) => setEditor({ ...editor, question: e.target.value })} className={inputClass} placeholder="How do I deposit with a card?" maxLength={300} />
                    </Field>
                    <Field label="Keywords" hint="Comma-separated words and phrases visitors might use, including slang or other languages.">
                      <input value={editor.keywords} onChange={(e) => setEditor({ ...editor, keywords: e.target.value })} className={inputClass} placeholder="card deposit, visa, mastercard, top up, pending deposit" maxLength={600} />
                    </Field>
                    <Field label="Answer" hint="Write clear, accurate, visitor-friendly copy. Never promise profits or mention internal/admin tools.">
                      <textarea value={editor.answer} onChange={(e) => setEditor({ ...editor, answer: e.target.value })} className={textareaClass} rows={7} placeholder="Explain the answer in plain language…" maxLength={5000} required />
                    </Field>
                    <Field label="Links (optional)" hint="One per line in the format: Label | /path — only internal /paths are allowed.">
                      <textarea value={editor.linksText} onChange={(e) => setEditor({ ...editor, linksText: e.target.value })} className={textareaClass} rows={2} placeholder={"Explore plans | /plans\nFees | /fees"} />
                    </Field>
                    <SwitchRow label="Active" hint="Inactive articles are kept but never used in AI replies." checked={editor.status} onChange={(v) => setEditor({ ...editor, status: v })} />
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button type="button" onClick={() => setEditor(null)} className="h-10 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 text-[12px] font-bold text-slate-300 transition hover:bg-white/[0.07]">
                      Cancel
                    </button>
                    <button type="submit" disabled={saving} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 text-[12.5px] font-bold text-[#03110f] transition hover:bg-emerald-300 disabled:opacity-50">
                      {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      {saving ? "Saving…" : editor.id ? "Save article" : "Publish article"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.015] p-6 text-center">
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-[13px] font-bold text-slate-200">Teach the AI something new</p>
                  <p className="mx-auto mt-1 max-w-[300px] text-[11.5px] leading-relaxed text-slate-500">
                    Select an article to edit it, or write a new one. Custom articles are used together with the {builtin.length} built-in answers and live platform data.
                  </p>
                  <button type="button" onClick={openNew} className="mx-auto mt-4 flex h-9 items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 text-[12px] font-bold text-[#03110f] transition hover:bg-emerald-300">
                    <Plus className="h-4 w-4" /> New article
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Built-in answers */
        <div>
          <p className="mb-3 flex items-center gap-2 text-[11.5px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/70" />
            Built-in answers are curated and read-only. {filteredBuiltin.length} of {builtin.length} shown{filteredBuiltin.length !== builtin.length ? " (filtered)" : ""}.
          </p>
          {filteredBuiltin.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.015] px-6 py-14 text-center text-[12px] text-slate-400">No built-in answers match your search.</div>
          ) : (
            <div className="grid gap-2.5 lg:grid-cols-2">
              {filteredBuiltin.map((row) => {
                const open = openBuiltin === row.id;
                return (
                  <article key={row.id} className={`rounded-2xl border transition ${open ? "border-emerald-400/30 bg-emerald-400/[0.04]" : "border-white/[0.07] bg-white/[0.02] hover:border-white/[0.14]"}`}>
                    <button type="button" onClick={() => setOpenBuiltin(open ? null : row.id)} className="flex w-full items-start gap-3 p-3.5 text-left" aria-expanded={open}>
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/[0.07] text-cyan-300">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md border border-cyan-400/25 bg-cyan-400/[0.08] px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide text-cyan-300">{row.category}</span>
                          <span className="text-[10px] text-slate-500">{row.id}</span>
                        </span>
                        <span className="mt-1 block text-[12.5px] font-bold text-white">{row.title}</span>
                        {!open && row.question ? <span className="mt-0.5 line-clamp-1 block text-[11px] italic text-slate-400">“{row.question}”</span> : null}
                      </span>
                      <span className="mt-0.5 shrink-0 text-slate-500">{open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</span>
                    </button>
                    {open ? (
                      <div className="border-t border-white/[0.06] px-3.5 pb-3.5 pt-3">
                        {row.question ? <p className="mb-2 text-[11.5px] font-semibold italic text-slate-300">“{row.question}”</p> : null}
                        <p className="whitespace-pre-wrap text-[12px] leading-relaxed text-slate-300">{row.answer}</p>
                        {row.keywords ? (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {row.keywords
                              .split(",")
                              .map((k) => k.trim())
                              .filter(Boolean)
                              .map((k) => (
                                <span key={k} className="rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-slate-400">
                                  {k}
                                </span>
                              ))}
                          </div>
                        ) : null}
                        {row.links?.length ? (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {row.links.map((l) => (
                              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-400/[0.07] px-2 py-1 text-[10.5px] font-semibold text-emerald-200 transition hover:bg-emerald-400/15">
                                {l.label} <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            ))}
                          </div>
                        ) : null}
                        <button
                          type="button"
                          onClick={() =>
                            setEditor({
                              title: row.title,
                              category: row.category,
                              question: row.question,
                              keywords: row.keywords,
                              answer: row.answer,
                              linksText: (row.links || []).map((l) => `${l.label} | ${l.href}`).join("\n"),
                              status: true,
                              sort: -10,
                            })
                          }
                          className="mt-3 flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 text-[11px] font-semibold text-slate-200 transition hover:border-emerald-400/30 hover:text-emerald-200"
                        >
                          <FilePlus2 className="h-3.5 w-3.5" /> Copy to a custom article
                        </button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <p className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
        <Check className="h-3 w-3 text-emerald-400/70" /> Changes to articles take effect immediately for new AI replies. Existing conversations keep their history.
      </p>
    </div>
  );
}
