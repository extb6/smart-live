"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Eye, EyeOff, Globe2, LayoutTemplate, Loader2, MonitorSmartphone, Plus, RotateCcw, Save, X } from "lucide-react";
import type { AdminChatSettingsView } from "@/lib/chat/admin-service";
import { CHAT_PAGES } from "@/lib/chat/pages";
import { NoticeBar, SectionCard, SwitchRow, inputClass, useNotice } from "./ui";

type PagesMode = "all" | "include" | "exclude";
type FormState = { enabled: boolean; showPublic: boolean; showApp: boolean; pagesMode: PagesMode; pages: string[] };

const KNOWN_PATHS = new Set(CHAT_PAGES.map((p) => p.path));

function toForm(s: AdminChatSettingsView): FormState {
  return {
    enabled: s.enabled,
    showPublic: s.showPublic,
    showApp: s.showApp,
    pagesMode: s.pagesMode,
    pages: [...s.pages],
  };
}

const MODES: { id: PagesMode; title: string; description: string }[] = [
  { id: "all", title: "Everywhere", description: "Show on all public pages and dashboard pages that are switched on. The page list below is ignored." },
  { id: "include", title: "Only selected pages", description: "Show only on the pages ticked below. Everything else stays clean." },
  { id: "exclude", title: "All except selected pages", description: "Show everywhere that is switched on, except the pages ticked below." },
];

function validRule(value: string): boolean {
  const v = value.trim();
  if (!v.startsWith("/") || v.startsWith("//") || v.length > 120) return false;
  if (v === "/admin" || v.startsWith("/admin/") || v === "/agent" || v.startsWith("/agent/") || v.startsWith("/api")) return false;
  return /^\/[A-Za-z0-9\-_/]*(\/\*)?$/.test(v);
}

export function AdminPagesTab({ settings, onSettings }: { settings: AdminChatSettingsView; onSettings: (s: AdminChatSettingsView) => void }) {
  const { notice, showNotice } = useNotice();
  const initial = useMemo(() => toForm(settings), [settings]);
  const [form, setForm] = useState<FormState>(initial);
  const [customInput, setCustomInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(toForm(settings));
  }, [settings]);

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial]);

  const groups = useMemo(() => {
    const map = new Map<string, typeof CHAT_PAGES>();
    for (const p of CHAT_PAGES) {
      const list = map.get(p.group) || [];
      list.push(p);
      map.set(p.group, list);
    }
    return Array.from(map.entries());
  }, []);

  const customRules = useMemo(() => form.pages.filter((p) => !KNOWN_PATHS.has(p)), [form.pages]);

  function togglePage(path: string) {
    setForm((prev) => ({ ...prev, pages: prev.pages.includes(path) ? prev.pages.filter((p) => p !== path) : [...prev.pages, path] }));
  }

  function addCustom() {
    const value = customInput.trim();
    if (!value) return;
    if (!validRule(value)) {
      showNotice("error", "Enter a valid path such as /pricing or /blog/*. Admin, agent and API routes are always excluded.");
      return;
    }
    if (form.pages.includes(value)) {
      showNotice("info", `${value} is already in the list.`);
      return;
    }
    if (form.pages.length >= 200) {
      showNotice("error", "You can configure up to 200 page rules.");
      return;
    }
    setForm((prev) => ({ ...prev, pages: [...prev.pages, value] }));
    setCustomInput("");
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/chat/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          settings: {
            live_chat_enabled: form.enabled,
            live_chat_show_public: form.showPublic,
            live_chat_show_app: form.showApp,
            live_chat_pages_mode: form.pagesMode,
            live_chat_pages: form.pages,
          },
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        showNotice("error", data?.error || "Unable to save display settings.");
        return;
      }
      if (data.settings) onSettings(data.settings as AdminChatSettingsView);
      showNotice("success", "Display settings saved. Visitors will see the widget on the updated pages right away.");
    } catch {
      showNotice("error", "Unable to save display settings right now.");
    } finally {
      setSaving(false);
    }
  }

  const effectiveCount = form.pagesMode === "all" ? "all enabled pages" : `${form.pages.length} rule${form.pages.length === 1 ? "" : "s"}`;

  return (
    <div className="space-y-4">
      <NoticeBar notice={notice} />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <SectionCard title="Master switches" description="Control whether the chat widget loads on the public website and inside the signed-in user dashboard." icon={Eye}>
            <div className="grid gap-2 sm:grid-cols-3">
              <SwitchRow label="Live chat enabled" hint="Master switch for the visitor widget." checked={form.enabled} onChange={(v) => setForm((p) => ({ ...p, enabled: v }))} />
              <SwitchRow label="Public website" hint="Marketing pages, blog, plans, FAQs and more." checked={form.showPublic} onChange={(v) => setForm((p) => ({ ...p, showPublic: v }))} />
              <SwitchRow label="User dashboard" hint="Signed-in pages under /app." checked={form.showApp} onChange={(v) => setForm((p) => ({ ...p, showApp: v }))} />
            </div>
            {!form.enabled ? (
              <p className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-3 py-2.5 text-[11.5px] leading-relaxed text-amber-200">
                The widget is switched off. No visitor will see the chat button, and existing conversations will not receive new visitor messages until it is turned back on.
              </p>
            ) : null}
          </SectionCard>

          <SectionCard title="Where to display" description="Choose how the page rules below are applied." icon={LayoutTemplate}>
            <div className="grid gap-2 sm:grid-cols-3">
              {MODES.map((m) => {
                const active = form.pagesMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, pagesMode: m.id }))}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      active ? "border-emerald-400/40 bg-emerald-400/[0.08] ring-1 ring-inset ring-emerald-400/20" : "border-white/[0.07] bg-white/[0.02] hover:border-white/20"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className={`text-[12.5px] font-bold ${active ? "text-emerald-200" : "text-slate-200"}`}>{m.title}</span>
                      <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${active ? "border-emerald-400 bg-emerald-400 text-[#03110f]" : "border-white/20"}`}>
                        {active ? <Check className="h-2.5 w-2.5" /> : null}
                      </span>
                    </span>
                    <span className="mt-1 block text-[10.5px] leading-relaxed text-slate-400">{m.description}</span>
                  </button>
                );
              })}
            </div>
          </SectionCard>

          <SectionCard
            title="Page rules"
            description="Tick the pages the widget should include or exclude, depending on the mode above. Admin, agent and API routes are always excluded automatically."
            icon={Globe2}
            right={
              <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10.5px] font-bold text-slate-300">
                {form.pages.length} selected
              </span>
            }
          >
            {form.pagesMode === "all" ? (
              <p className="mb-3 flex items-start gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] px-3 py-2.5 text-[11.5px] leading-relaxed text-cyan-100/90">
                <EyeOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Mode is set to “Everywhere”, so the selections below are saved but not applied. Switch to “Only selected pages” or “All except selected pages” to use them.
              </p>
            ) : null}

            <div className="space-y-4">
              {groups.map(([group, pages]) => (
                <div key={group}>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{group}</p>
                    <button
                      type="button"
                      onClick={() => {
                        const paths = pages.map((p) => p.path);
                        const allOn = paths.every((p) => form.pages.includes(p));
                        setForm((prev) => ({
                          ...prev,
                          pages: allOn ? prev.pages.filter((p) => !paths.includes(p)) : Array.from(new Set([...prev.pages, ...paths])),
                        }));
                      }}
                      className="text-[10.5px] font-semibold text-emerald-300 transition hover:text-emerald-200"
                    >
                      {pages.every((p) => form.pages.includes(p.path)) ? "Clear all" : "Select all"}
                    </button>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    {pages.map((p) => {
                      const checked = form.pages.includes(p.path);
                      return (
                        <button
                          key={p.path}
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => togglePage(p.path)}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
                            checked ? "border-emerald-400/35 bg-emerald-400/[0.08]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.14]"
                          }`}
                        >
                          <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${checked ? "border-emerald-400 bg-emerald-400 text-[#03110f]" : "border-white/20 bg-white/[0.03]"}`}>
                            {checked ? <Check className="h-3 w-3" /> : null}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-[12px] font-semibold ${checked ? "text-emerald-100" : "text-slate-200"}`}>{p.label}</span>
                            <span className="block truncate font-mono text-[10px] text-slate-500">{p.path}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Custom rules */}
            <div className="mt-5 border-t border-white/[0.06] pt-4">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Custom paths</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustom();
                    }
                  }}
                  className={inputClass}
                  placeholder="/pricing or /blog/* (wildcard matches sub-pages)"
                  maxLength={120}
                  aria-label="Custom page path"
                />
                <button
                  type="button"
                  onClick={addCustom}
                  className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3.5 text-[12px] font-bold text-emerald-200 transition hover:bg-emerald-400/20"
                >
                  <Plus className="h-3.5 w-3.5" /> Add path
                </button>
              </div>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-500">
                Use <span className="font-mono text-slate-400">/path</span> for a single page or <span className="font-mono text-slate-400">/path/*</span> to match the page and everything beneath it. Admin, agent and API paths can never be added.
              </p>

              {customRules.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {customRules.map((rule) => (
                    <li key={rule} className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] py-1 pl-3 pr-1.5 text-[11.5px] font-semibold text-slate-200">
                      <span className="font-mono">{rule}</span>
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, pages: prev.pages.filter((p) => p !== rule) }))}
                        className="flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
                        aria-label={`Remove ${rule}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[11px] text-slate-500">No custom paths added yet.</p>
              )}
            </div>
          </SectionCard>
        </div>

        {/* Summary + save */}
        <div>
          <div className="space-y-4 xl:sticky xl:top-4">
            <SectionCard title="Display summary" description="What visitors will experience after saving." icon={MonitorSmartphone}>
              <div className="space-y-2">
                <SummaryRow
                  ok={form.enabled}
                  label="Widget status"
                  value={form.enabled ? "Enabled" : "Disabled everywhere"}
                />
                <SummaryRow
                  ok={form.enabled && form.showPublic}
                  label="Public website"
                  value={!form.enabled ? "Hidden" : form.showPublic ? `Shown on ${effectiveCount}` : "Hidden"}
                />
                <SummaryRow
                  ok={form.enabled && form.showApp}
                  label="User dashboard (/app)"
                  value={!form.enabled ? "Hidden" : form.showApp ? `Shown on ${effectiveCount}` : "Hidden"}
                />
                <SummaryRow ok label="Admin & agent routes" value="Always excluded" />
              </div>
              {form.enabled && form.pagesMode !== "all" && form.pages.length > 0 ? (
                <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                    {form.pagesMode === "include" ? "Shown only on" : "Hidden on"}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {form.pages.slice(0, 30).map((p) => (
                      <span key={p} className="rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                        {p}
                      </span>
                    ))}
                    {form.pages.length > 30 ? <span className="px-1 text-[10px] text-slate-500">+{form.pages.length - 30} more</span> : null}
                  </div>
                </div>
              ) : null}
            </SectionCard>

            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm(initial)}
                  disabled={!dirty || saving}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 text-[12px] font-bold text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={() => void save()}
                  disabled={!dirty || saving}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 text-[12.5px] font-bold text-[#03110f] transition hover:bg-emerald-300 disabled:opacity-40"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {saving ? "Saving…" : dirty ? "Save display rules" : "All changes saved"}
                </button>
              </div>
              {dirty ? <p className="mt-2 text-[10.5px] font-semibold text-amber-300">You have unsaved changes.</p> : null}
              <p className="mt-2 text-[10.5px] leading-relaxed text-slate-500">
                Changes apply immediately to new page loads. Visitors who already have a chat open keep their conversation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ ok, label, value }: { ok: boolean; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
      <span className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-300">
        {ok ? <Eye className="h-3.5 w-3.5 text-emerald-300" /> : <EyeOff className="h-3.5 w-3.5 text-slate-500" />}
        {label}
      </span>
      <span className={`text-right text-[11px] font-bold ${ok ? "text-emerald-200" : "text-slate-400"}`}>{value}</span>
    </div>
  );
}
