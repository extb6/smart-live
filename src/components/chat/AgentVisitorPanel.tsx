"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Clock,
  Copy,
  Check,
  ExternalLink,
  Globe2,
  History,
  Laptop,
  Mail,
  MapPin,
  MonitorSmartphone,
  Navigation,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  UserRound,
  X,
} from "lucide-react";
import type { ConversationDetail } from "@/lib/chat/agent-service";
import { avatarGradient, flagFor, fmtDateTime, fmtDuration, fmtDurationShort, fmtTime, initials, languageNative, pageLabel, timeAgo } from "./agent-ui";

function deviceIcon(type: string) {
  if (type === "mobile") return Smartphone;
  if (type === "tablet") return Tablet;
  return Laptop;
}

export function AgentVisitorPanel({ detail, onClose }: { detail: ConversationDetail; onClose: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState("");
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const v = detail.visitor;
  const currentVisit = detail.visits[0];
  const liveExtra = v.isOnline ? Math.max(0, (now - new Date(v.lastSeenAt).getTime()) / 1000) : 0;
  const onSiteSeconds = v.totalActiveSeconds + liveExtra;
  const visitSeconds = currentVisit ? (currentVisit.endedAt ? currentVisit.durationSeconds : Math.max(0, (now - new Date(currentVisit.startedAt).getTime()) / 1000)) : 0;
  const pageSeconds = v.isOnline && v.currentPageEnteredAt ? Math.max(0, (now - new Date(v.currentPageEnteredAt).getTime()) / 1000) : 0;
  const DeviceIcon = deviceIcon(v.deviceType);
  const location = [v.city, v.region, v.country].filter(Boolean).join(", ");
  const mapHref = v.latitude != null && v.longitude != null ? `https://www.openstreetmap.org/?mlat=${v.latitude}&mlon=${v.longitude}#map=12/${v.latitude}/${v.longitude}` : "";

  const pagesByVisit = useMemo(() => {
    const map = new Map<string, typeof detail.pages>();
    for (const p of detail.pages) {
      const list = map.get(p.visitId) || [];
      list.push(p);
      map.set(p.visitId, list);
    }
    return map;
  }, [detail.pages]);

  async function copy(text: string, key: string) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? "" : c)), 1400);
    } catch {
      /* clipboard may be blocked */
    }
  }

  return (
    <aside className="flex h-full w-full flex-col border-l border-white/[0.07] bg-[#061813] md:w-[360px] md:shrink-0">
      <div className="flex shrink-0 items-center justify-between border-b border-white/[0.07] px-4 py-3.5">
        <div>
          <p className="text-sm font-bold text-white">Visitor insights</p>
          <p className="mt-0.5 text-[10.5px] text-slate-500">Live journey, device and location</p>
        </div>
        <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-white" aria-label="Close visitor info">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="agent-scroll flex-1 space-y-3 overflow-y-auto p-3.5">
        {/* Identity */}
        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <div className="flex items-start gap-3">
            <div className="relative shrink-0">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${avatarGradient(v.id)} text-sm font-bold text-white shadow-lg`}>
                {initials(v.name || v.email || "V")}
              </div>
              <span className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#061813] ${v.isOnline ? "bg-emerald-400" : "bg-slate-500"}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">{v.name || "Unnamed visitor"}</p>
              <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-slate-400">
                <Mail className="h-3 w-3 shrink-0" />
                <span className="truncate">{v.email || "Email not provided"}</span>
                {v.email ? (
                  <button type="button" onClick={() => void copy(v.email, "email")} className="shrink-0 text-slate-500 hover:text-emerald-300" aria-label="Copy email">
                    {copied === "email" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  </button>
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-300">
                  {flagFor(v.language)} {languageNative(v.language)}
                </span>
                {v.userId ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    <ShieldCheck className="h-2.5 w-2.5" /> Signed in · ID {v.userId}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-500">
                    <UserRound className="h-2.5 w-2.5" /> Guest visitor
                  </span>
                )}
                {v.visitCount > 1 ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
                    <RefreshCw className="h-2.5 w-2.5" /> Returning · {v.visitCount} visits
                  </span>
                ) : null}
                {v.siteName ? (
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-violet-400/25 bg-violet-400/10 px-2 py-0.5 text-[10px] font-medium text-violet-200"
                    title={v.siteDomain ? `Connected website: ${v.siteDomain}` : "Connected website"}
                  >
                    <Globe2 className="h-2.5 w-2.5" /> {v.siteName}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* Live tracking */}
        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              <Clock className="h-3.5 w-3.5 text-emerald-300" /> Live time track
            </h3>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${v.isOnline ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300" : "border-white/10 bg-white/[0.04] text-slate-400"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${v.isOnline ? "animate-pulse bg-emerald-400" : "bg-slate-500"}`} />
              {v.isOnline ? "Online now" : "Offline"}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.06] bg-black/25 px-2.5 py-2">
              <p className="text-[9.5px] uppercase tracking-wider text-slate-500">On site</p>
              <p className="mt-1 font-mono text-[13px] font-bold text-emerald-300">{fmtDurationShort(onSiteSeconds)}</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-black/25 px-2.5 py-2">
              <p className="text-[9.5px] uppercase tracking-wider text-slate-500">This visit</p>
              <p className="mt-1 font-mono text-[13px] font-bold text-cyan-300">{fmtDurationShort(visitSeconds)}</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-black/25 px-2.5 py-2">
              <p className="text-[9.5px] uppercase tracking-wider text-slate-500">On page</p>
              <p className="mt-1 font-mono text-[13px] font-bold text-white">{v.isOnline ? fmtDurationShort(pageSeconds) : "—"}</p>
            </div>
          </div>
          <dl className="mt-3 space-y-1.5 text-[11.5px]">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">First seen</dt>
              <dd className="text-right text-slate-300">{fmtDateTime(v.firstSeenAt)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Last active</dt>
              <dd className="text-right text-slate-300">{timeAgo(v.lastSeenAt, now)} · {fmtTime(v.lastSeenAt)}</dd>
            </div>
            {v.leftAt ? (
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Left the site</dt>
                <dd className="text-right text-amber-200/90">{timeAgo(v.leftAt, now)} · {fmtTime(v.leftAt)}</dd>
              </div>
            ) : null}
            {v.returnedAt ? (
              <div className="flex justify-between gap-3">
                <dt className="text-slate-500">Returned</dt>
                <dd className="text-right text-cyan-200/90">{timeAgo(v.returnedAt, now)} · {fmtTime(v.returnedAt)}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        {/* Current page */}
        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <Navigation className="h-3.5 w-3.5 text-cyan-300" /> Current page
          </h3>
          <div className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.05] px-3 py-2.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300">
              <Globe2 className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-semibold text-white">{v.currentPageTitle || pageLabel(v.currentPage)}</p>
              <p className="mt-0.5 break-all font-mono text-[10.5px] text-cyan-200/70">{v.currentPage}</p>
            </div>
            <a href={v.currentPage} target="_blank" rel="noreferrer" className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white" aria-label="Open page in new tab">
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        {/* Location */}
        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-rose-300" /> Live location
          </h3>
          <p className="mt-2 text-[12.5px] font-semibold text-white">{location || "Location unavailable"}</p>
          <p className="mt-1 font-mono text-[10.5px] text-slate-500">
            {v.latitude != null && v.longitude != null ? `${v.latitude.toFixed(4)}, ${v.longitude.toFixed(4)}` : "No coordinates"} {v.timezone ? `· ${v.timezone}` : ""}
          </p>
          {mapHref ? (
            <a href={mapHref} target="_blank" rel="noreferrer" className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:text-white">
              <MapPin className="h-3 w-3 text-emerald-300" /> View on map <ExternalLink className="h-2.5 w-2.5" />
            </a>
          ) : null}
        </section>

        {/* Device & network */}
        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <MonitorSmartphone className="h-3.5 w-3.5 text-violet-300" /> Device & network
          </h3>
          <dl className="mt-2.5 space-y-2 text-[11.5px]">
            <div className="flex items-start justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-slate-500"><DeviceIcon className="h-3.5 w-3.5" /> Device</dt>
              <dd className="text-right text-slate-200">{v.deviceType} · {v.browser} · {v.os}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500">IP address</dt>
              <dd className="flex items-center gap-1.5 text-right font-mono text-slate-200">
                {v.ip || "Unknown"}
                {v.ip ? (
                  <button type="button" onClick={() => void copy(v.ip, "ip")} className="text-slate-500 hover:text-emerald-300" aria-label="Copy IP">
                    {copied === "ip" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  </button>
                ) : null}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500">Landing page</dt>
              <dd className="break-all text-right font-mono text-[10.5px] text-slate-300">{v.landingPage || "/"}</dd>
            </div>
            {v.referrer ? (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500">Came from</dt>
                <dd className="max-w-[190px] break-all text-right text-[10.5px] text-slate-400">{v.referrer}</dd>
              </div>
            ) : null}
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500">Browser language</dt>
              <dd className="text-right text-slate-300">{flagFor(v.language)} {languageNative(v.language)}</dd>
            </div>
          </dl>
          <details className="mt-2.5 rounded-xl border border-white/[0.06] bg-black/20 px-2.5 py-2">
            <summary className="cursor-pointer text-[10.5px] font-medium text-slate-500 hover:text-slate-300">Full user agent</summary>
            <p className="mt-1.5 break-all font-mono text-[10px] leading-relaxed text-slate-400">{v.userAgent || "—"}</p>
          </details>
        </section>

        {/* Full navigation history */}
        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              <History className="h-3.5 w-3.5 text-emerald-300" /> Navigation history
            </h3>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-400">{detail.pages.length} pages</span>
          </div>
          {detail.pages.length === 0 ? (
            <p className="mt-3 text-[11.5px] text-slate-500">No page history recorded yet.</p>
          ) : (
            <ol className="mt-3 space-y-0">
              {detail.pages.map((p, idx) => {
                const prev = detail.pages[idx - 1];
                const newVisit = !prev || prev.visitId !== p.visitId;
                const dur = p.leftAt ? p.durationSeconds : Math.max(0, (now - new Date(p.enteredAt).getTime()) / 1000);
                return (
                  <li key={p.id}>
                    {newVisit ? (
                      <div className="mb-2 mt-3 flex items-center gap-2 first:mt-0">
                        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-emerald-300">Visit · {fmtDateTime(p.enteredAt)}</span>
                        <span className="h-px flex-1 bg-white/[0.06]" />
                      </div>
                    ) : null}
                    <div className="relative flex gap-2.5 pb-3.5 last:pb-0">
                      {idx < detail.pages.length - 1 ? <span className="absolute left-[7px] top-4 h-full w-px bg-white/[0.08]" /> : null}
                      <span className={`relative z-10 mt-1.5 h-[15px] w-[15px] shrink-0 rounded-full border-2 border-[#061813] ${!p.leftAt ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,240,168,0.8)]" : "bg-slate-600"}`} />
                      <div className="min-w-0 flex-1 rounded-xl border border-white/[0.05] bg-black/20 px-2.5 py-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[11.5px] font-semibold text-slate-100">{p.title || pageLabel(p.path)}</p>
                            <p className="mt-0.5 break-all font-mono text-[10px] text-emerald-300/70">{p.path}</p>
                          </div>
                          <a href={p.path} target="_blank" rel="noreferrer" className="shrink-0 text-slate-600 transition hover:text-white" aria-label="Open page">
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[9.5px] text-slate-500">
                          <span>{fmtTime(p.enteredAt)} {p.leftAt ? `→ ${fmtTime(p.leftAt)}` : "→ now"}</span>
                          <span className={`font-mono ${!p.leftAt ? "text-emerald-300" : "text-slate-400"}`}>{fmtDurationShort(dur)}</span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Visits */}
        <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
          <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <RefreshCw className="h-3.5 w-3.5 text-cyan-300" /> Visits & time left
          </h3>
          {detail.visits.length === 0 ? (
            <p className="mt-3 text-[11.5px] text-slate-500">No visits recorded yet.</p>
          ) : (
            <ul className="mt-2.5 space-y-2">
              {detail.visits.map((visit, idx) => {
                const live = !visit.endedAt;
                const dur = live ? Math.max(0, (now - new Date(visit.startedAt).getTime()) / 1000) : visit.durationSeconds;
                return (
                  <li key={visit.id} className="rounded-xl border border-white/[0.05] bg-black/20 px-2.5 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-200">
                        {idx === 0 ? (live ? "Current visit" : "Latest visit") : `Visit ${detail.visits.length - idx}`}
                      </span>
                      <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${live ? "bg-emerald-400/10 text-emerald-300" : "bg-white/[0.05] text-slate-400"}`}>{live ? "Live" : "Ended"}</span>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {fmtDateTime(visit.startedAt)} → {live ? "now" : fmtTime(visit.endedAt || visit.lastSeenAt)}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-[10px]">
                      <span className="text-slate-500">{visit.pagesCount} pages · exit {visit.exitPage || "—"}</span>
                      <span className="font-mono text-slate-300">{fmtDuration(dur)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </aside>
  );
}
