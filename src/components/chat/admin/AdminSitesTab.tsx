"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Globe2,
  Link2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import type { ChatSiteView } from "@/lib/chat/sites";
import { Field, NoticeBar, SectionCard, inputClass, useNotice } from "./ui";

function snippetFor(appUrl: string, siteKey: string): string {
  return `<script src="${appUrl}/embed.js" data-site="${siteKey}" async></script>`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy copy */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function timeAgo(iso: string | null): string {
  if (!iso) return "No chats yet";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "No chats yet";
  const diff = Math.max(0, Date.now() - t);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Active just now";
  if (mins < 60) return `Active ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Active ${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `Active ${days}d ago`;
}

function CopyButton({ text, label = "Copy code", onCopied, primary = false }: { text: string; label?: string; onCopied?: (ok: boolean) => void; primary?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyText(text);
        onCopied?.(ok);
        if (!ok) return;
        setCopied(true);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2200);
      }}
      className={
        primary
          ? "flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-400/15 px-3 text-[11.5px] font-bold text-emerald-200 transition hover:bg-emerald-400/25"
          : "flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 text-[11px] font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08]"
      }
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied!" : label}
    </button>
  );
}

export function AdminSitesTab({ appUrl: appUrlProp }: { appUrl?: string }) {
  const { notice, showNotice } = useNotice();
  const [sites, setSites] = useState<ChatSiteView[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [creating, setCreating] = useState(false);
  const [freshKey, setFreshKey] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDomain, setEditDomain] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const appUrl = useMemo(() => {
    const raw = (appUrlProp || "").trim() || (typeof window !== "undefined" ? window.location.origin : "");
    return raw.replace(/\/+$/, "");
  }, [appUrlProp]);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await fetch("/api/chat/admin/sites", { cache: "no-store", credentials: "same-origin" });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.ok && Array.isArray(data.sites)) {
          setSites(data.sites as ChatSiteView[]);
          setLoadError("");
        } else if (!silent) {
          setLoadError(data?.error || "Unable to load connected websites.");
        }
      } catch {
        if (!silent) setLoadError("Unable to load connected websites. Check your connection.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void load();
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void load(true);
    }, 12_000);
    return () => window.clearInterval(id);
  }, [load]);

  const create = async () => {
    if (creating) return;
    const cleanName = name.trim();
    const cleanDomain = domain.trim();
    if (!cleanName || !cleanDomain) {
      showNotice("error", "Enter both a website name and its address (e.g. acme.com).");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/chat/admin/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ name: cleanName, domain: cleanDomain }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok && data.site) {
        setSites(Array.isArray(data.sites) ? (data.sites as ChatSiteView[]) : [data.site as ChatSiteView, ...sites]);
        setFreshKey((data.site as ChatSiteView).siteKey);
        setName("");
        setDomain("");
        showNotice("success", `${(data.site as ChatSiteView).name} is connected. Copy the widget code and paste it before the closing </head> tag of your website.`);
      } else {
        showNotice("error", data?.error || "Unable to connect the website.");
      }
    } catch {
      showNotice("error", "Unable to connect the website. Check your connection.");
    } finally {
      setCreating(false);
    }
  };

  const patch = async (id: number, payload: Record<string, unknown>, okMessage?: string) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/chat/admin/sites", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id, ...payload }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setSites(Array.isArray(data.sites) ? (data.sites as ChatSiteView[]) : sites);
        if (okMessage) showNotice("success", okMessage);
        return true;
      }
      showNotice("error", data?.error || "Unable to update the website.");
      return false;
    } catch {
      showNotice("error", "Unable to update the website. Check your connection.");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: number) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/chat/admin/sites?id=${id}`, { method: "DELETE", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setSites(Array.isArray(data.sites) ? (data.sites as ChatSiteView[]) : sites.filter((s) => s.id !== id));
        setConfirmId(null);
        if (freshKey) setFreshKey("");
        showNotice("success", "Website removed. The widget stops loading on that site immediately.");
      } else {
        showNotice("error", data?.error || "Unable to remove the website.");
      }
    } catch {
      showNotice("error", "Unable to remove the website. Check your connection.");
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (site: ChatSiteView) => {
    setEditingId(site.id);
    setEditName(site.name);
    setEditDomain(site.domain);
    setConfirmId(null);
  };

  const saveEdit = async (site: ChatSiteView) => {
    const ok = await patch(site.id, { name: editName.trim(), domain: editDomain.trim() }, "Website updated.");
    if (ok) setEditingId(null);
  };

  return (
    <div className="space-y-5">
      <NoticeBar notice={notice} />

      {/* How it works */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-400/20 bg-[linear-gradient(135deg,rgba(16,217,140,0.10),rgba(4,19,15,0.4))] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">
              <Rocket className="h-3.5 w-3.5" /> Connect a website
            </p>
            <h2 className="mt-1.5 text-xl font-black tracking-tight text-white">Put live chat on any website in one line</h2>
            <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate-300">
              Add the company website below, copy its widget code and paste it before the closing{" "}
              <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[11.5px] text-emerald-200">&lt;/head&gt;</code> tag.
              The chat bubble, AI assistant and human handoff start running on that website automatically — no other setup needed.
            </p>
          </div>
          <ol className="grid shrink-0 grid-cols-3 gap-2 text-center lg:w-[420px]">
            {[
              ["1", "Connect", "Add the website address"],
              ["2", "Copy code", "One script tag"],
              ["3", "Paste in <head>", "Chat goes live instantly"],
            ].map(([n, title, sub]) => (
              <li key={n} className="rounded-xl border border-white/[0.08] bg-black/20 px-2 py-3">
                <span className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400 text-[11px] font-black text-[#03110f]">{n}</span>
                <p className="mt-1.5 text-[11.5px] font-bold text-white">{title}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-400">{sub}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* Add website */}
        <SectionCard title="Add a website" description="Give it a recognisable name and the address visitors use." icon={Plus}>
          <div className="space-y-3">
            <Field label="Website name">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Acme Store"
                maxLength={80}
                className={inputClass}
              />
            </Field>
            <Field label="Website address" hint="Any format works: acme.com, www.acme.com or https://acme.com/shop — we store the domain.">
              <input
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="acme.com"
                maxLength={200}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void create();
                  }
                }}
                className={inputClass}
              />
            </Field>
            <button
              type="button"
              onClick={() => void create()}
              disabled={creating}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 text-[12.5px] font-black text-[#03110f] transition hover:bg-emerald-300 disabled:opacity-60"
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
              {creating ? "Connecting…" : "Connect website"}
            </button>
            <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-slate-500">
              <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-emerald-300/70" />
              Each website gets its own key. The widget uses your global appearance, AI and knowledge settings, and visitors are tracked per website.
            </p>
          </div>
        </SectionCard>

        {/* Connected websites */}
        <SectionCard
          title="Connected websites"
          description="Copy the code for each website, pause it temporarily, or remove it completely."
          icon={Globe2}
          right={
            <button
              type="button"
              onClick={() => void load()}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 text-[11px] font-semibold text-slate-300 transition hover:bg-white/[0.08]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          }
        >
          {loading && !sites.length ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-300" />
              <p className="mt-2 text-[12px] text-slate-400">Loading connected websites…</p>
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-rose-400/25 bg-rose-400/[0.06] px-3 py-2.5 text-[12px] text-rose-200">{loadError}</div>
          ) : !sites.length ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-white/[0.015] px-5 py-10 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300">
                <Globe2 className="h-5 w-5" />
              </span>
              <p className="mt-3 text-[13px] font-bold text-white">No website connected yet</p>
              <p className="mt-1 max-w-sm text-[11.5px] leading-relaxed text-slate-400">
                Add your company website on the left to get its widget code. Paste the code before <code className="font-mono text-emerald-200">&lt;/head&gt;</code> and the chat widget appears on every page automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sites.map((site) => {
                const active = site.status === "active";
                const code = snippetFor(appUrl, site.siteKey);
                const isEditing = editingId === site.id;
                const busy = busyId === site.id;
                return (
                  <article
                    key={site.id}
                    className={`rounded-2xl border p-4 transition ${
                      freshKey === site.siteKey
                        ? "border-emerald-400/40 bg-emerald-400/[0.05]"
                        : "border-white/[0.07] bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <div className="grid gap-2 sm:grid-cols-2">
                            <input value={editName} onChange={(e) => setEditName(e.target.value)} className={inputClass} placeholder="Website name" maxLength={80} />
                            <input value={editDomain} onChange={(e) => setEditDomain(e.target.value)} className={inputClass} placeholder="acme.com" maxLength={200} />
                            <div className="flex gap-2 sm:col-span-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void saveEdit(site)}
                                className="flex h-9 items-center gap-1.5 rounded-xl bg-emerald-400 px-3 text-[11.5px] font-bold text-[#03110f] transition hover:bg-emerald-300 disabled:opacity-60"
                              >
                                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 text-[11.5px] font-semibold text-slate-300 transition hover:bg-white/[0.08]"
                              >
                                <X className="h-3.5 w-3.5" /> Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate text-[14px] font-bold text-white">{site.name}</h3>
                              <span
                                className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide ${
                                  active
                                    ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                                    : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                                }`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-400" : "bg-amber-400"}`} />
                                {active ? "Live" : "Paused"}
                              </span>
                            </div>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-slate-400">
                              <a href={`https://${site.domain}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-cyan-200 hover:underline">
                                <Globe2 className="h-3 w-3" /> {site.domain}
                              </a>
                              <span className="text-slate-600">·</span>
                              <span>{site.online} online now</span>
                              <span className="text-slate-600">·</span>
                              <span>{site.conversations} chats</span>
                              <span className="text-slate-600">·</span>
                              <span>{timeAgo(site.lastActivityAt)}</span>
                            </p>
                          </>
                        )}
                      </div>

                      {!isEditing ? (
                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void patch(site.id, { status: active ? "paused" : "active" }, active ? `${site.name} paused — the widget hides on that site.` : `${site.name} is live again.`)}
                            className="flex h-8 items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] disabled:opacity-50"
                          >
                            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                            {active ? "Pause" : "Activate"}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(site)}
                            className="flex h-8 items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08]"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                          {confirmId === site.id ? (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void remove(site.id)}
                                className="flex h-8 items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-400/15 px-2.5 text-[11px] font-bold text-rose-200 transition hover:bg-rose-400/25 disabled:opacity-50"
                              >
                                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Confirm remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmId(null)}
                                className="flex h-8 items-center rounded-lg px-2 text-[11px] font-semibold text-slate-400 hover:text-white"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmId(site.id)}
                              className="flex h-8 items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 text-[11px] font-semibold text-slate-400 transition hover:border-rose-400/30 hover:text-rose-200"
                              aria-label={`Remove ${site.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ) : null}
                    </div>

                    {/* Embed code */}
                    {!isEditing ? (
                      <div className="mt-3.5">
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
                            <Code2 className="h-3.5 w-3.5 text-emerald-300" /> Widget code — paste before &lt;/head&gt;
                          </p>
                          <span className="hidden font-mono text-[10px] text-slate-500 sm:inline">key: {site.siteKey}</span>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
                          <pre className="min-w-0 flex-1 whitespace-pre-wrap break-all rounded-xl border border-emerald-400/20 bg-[#020c09] px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-emerald-100">
                            <code>{code}</code>
                          </pre>
                          <CopyButton
                            text={code}
                            primary
                            onCopied={(ok) => showNotice(ok ? "success" : "error", ok ? "Widget code copied. Paste it before </head> on your website." : "Couldn't access the clipboard — select the code and copy it manually.")}
                          />
                        </div>
                        {!active ? (
                          <p className="mt-2 text-[11px] text-amber-200/90">
                            This website is paused — the code stays installed but the widget will not appear until you activate it.
                          </p>
                        ) : (
                          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                            Works on any HTML site, WordPress, Shopify, Wix, Webflow, React/Next.js or custom apps. One tag, no other changes — the widget loads automatically on every page of {site.domain}.
                          </p>
                        )}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </SectionCard>
      </div>

      {/* Installation help */}
      <SectionCard title="Where to paste the code" description="Paste the snippet once, right before the closing </head> tag of your website template." icon={Code2}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "HTML / any site",
              lines: ["<head>", "  …your existing tags…", "  <script src=\"…/embed.js\"", "    data-site=\"rc_live_…\" async></script>", "</head>"],
            },
            {
              title: "WordPress",
              lines: ["Appearance → Theme File Editor", "header.php (child theme)", "paste before </head>", "or use a “Header & Footer” plugin", "→ Scripts in Header"],
            },
            {
              title: "Shopify / Wix / Webflow",
              lines: ["Shopify: theme.liquid → before </head>", "Wix: Settings → Custom Code → Head", "Webflow: Project Settings", "→ Custom Code → Head Code", "Publish to apply"],
            },
            {
              title: "React / Next.js",
              lines: ["Add the <script … /> tag in", "app/layout.tsx <head>", "or pages/_document.tsx <Head>", "using the exact snippet above", "and redeploy"],
            },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="text-[11.5px] font-bold text-white">{item.title}</p>
              <div className="mt-2 space-y-0.5 font-mono text-[10.5px] leading-relaxed text-slate-400">
                {item.lines.map((line, i) => (
                  <p key={i} className={line.includes("embed.js") || line.includes("data-site") ? "text-emerald-200" : ""}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] px-3 py-2.5 text-[11.5px] leading-relaxed text-cyan-100/90">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
          <span>
            As soon as the tag is saved on your website, the chat bubble appears for visitors and conversations show up in <strong>Inbox &amp; Monitor</strong> — the AI answers instantly and you can take over at any time. The widget never shows on this admin console itself.
          </span>
        </div>
      </SectionCard>
    </div>
  );
}
