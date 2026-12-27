"use client";

import { useCallback, useEffect, useState } from "react";
import { BookOpen, ExternalLink, Globe2, Headset, LayoutTemplate, Loader2, Palette, RefreshCw, Users } from "lucide-react";
import type { AdminChatSettingsView } from "@/lib/chat/admin-service";
import { AgentApp, type AgentInitialUser } from "./AgentApp";
import { AdminAppearanceTab } from "./admin/AdminAppearanceTab";
import { AdminKnowledgeTab } from "./admin/AdminKnowledgeTab";
import { AdminPagesTab } from "./admin/AdminPagesTab";
import { AdminSitesTab } from "./admin/AdminSitesTab";
import { AdminTeamTab } from "./admin/AdminTeamTab";

type AdminTab = "inbox" | "sites" | "team" | "appearance" | "pages" | "knowledge";

const TABS: { id: AdminTab; label: string; short: string; icon: typeof Headset }[] = [
  { id: "inbox", label: "Inbox & Monitor", short: "Inbox", icon: Headset },
  { id: "sites", label: "Connect Website", short: "Websites", icon: Globe2 },
  { id: "team", label: "Team & Agents", short: "Team", icon: Users },
  { id: "appearance", label: "Widget & AI", short: "Widget", icon: Palette },
  { id: "pages", label: "Pages & Display", short: "Pages", icon: LayoutTemplate },
  { id: "knowledge", label: "Knowledge Base", short: "Knowledge", icon: BookOpen },
];

const TAB_IDS: AdminTab[] = ["inbox", "sites", "team", "appearance", "pages", "knowledge"];

export function AdminLiveChat({
  admin,
  initialTab = "inbox",
  appUrl = "",
}: {
  admin: AgentInitialUser & { role: string };
  initialTab?: string;
  appUrl?: string;
}) {
  const [tab, setTab] = useState<AdminTab>(TAB_IDS.includes(initialTab as AdminTab) ? (initialTab as AdminTab) : "inbox");
  const [settings, setSettings] = useState<AdminChatSettingsView | null>(null);
  const [settingsError, setSettingsError] = useState("");
  const [loadingSettings, setLoadingSettings] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoadingSettings(true);
    try {
      const res = await fetch("/api/chat/admin/settings", { cache: "no-store", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok && data.settings) {
        setSettings(data.settings as AdminChatSettingsView);
        setSettingsError("");
      } else {
        setSettingsError(data?.error || "Unable to load the chat settings.");
      }
    } catch {
      setSettingsError("Unable to load the chat settings. Check your connection.");
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const agentUser: AgentInitialUser = {
    id: admin.id,
    name: admin.name,
    username: admin.username,
    email: admin.email,
    role: admin.role,
    avatarUrl: admin.avatarUrl,
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">Support workspace</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">Live Chat</h1>
          <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">
            Monitor visitors in real time, take over AI conversations, manage your agent team and configure the chat widget — all from one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/agent"
            target="_blank"
            rel="noreferrer"
            className="flex h-9 items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 text-[11.5px] font-bold text-emerald-200 transition hover:bg-emerald-400/20"
          >
            <Headset className="h-3.5 w-3.5" /> Open agent app <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="rcw-scroll flex gap-1.5 overflow-x-auto rounded-2xl border border-white/[0.07] bg-white/[0.02] p-1.5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[12px] font-bold transition ${
                active
                  ? "border-emerald-400/35 bg-emerald-400/[0.12] text-emerald-200"
                  : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{t.label}</span>
              <span className="sm:hidden">{t.short}</span>
            </button>
          );
        })}
      </div>

      {/* Inbox stays mounted so alerts keep polling while other tabs are open */}
      <div className={tab === "inbox" ? "block" : "hidden"}>
        <AgentApp initialUser={agentUser} embedded />
      </div>

      {tab === "sites" ? <AdminSitesTab appUrl={appUrl} /> : null}

      {tab === "team" ? <AdminTeamTab admin={{ id: admin.id, name: admin.name, role: admin.role }} /> : null}

      {tab === "appearance" || tab === "pages" ? (
        settings ? (
          tab === "appearance" ? (
            <AdminAppearanceTab settings={settings} onSettings={setSettings} />
          ) : (
            <AdminPagesTab settings={settings} onSettings={setSettings} />
          )
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.02] px-6 py-16 text-center">
            {loadingSettings ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin text-emerald-300" />
                <p className="mt-2 text-[12px] text-slate-400">Loading chat settings…</p>
              </>
            ) : (
              <>
                <p className="text-[12.5px] font-semibold text-rose-200">{settingsError || "Unable to load the chat settings."}</p>
                <button
                  type="button"
                  onClick={() => void loadSettings()}
                  className="mt-3 flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 text-[11.5px] font-bold text-slate-200 transition hover:bg-white/[0.08]"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Try again
                </button>
              </>
            )}
          </div>
        )
      ) : null}

      {tab === "knowledge" ? <AdminKnowledgeTab /> : null}
    </div>
  );
}
