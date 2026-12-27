"use client";

import { useCallback, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

export type NoticeTone = "success" | "error" | "info";
export type Notice = { tone: NoticeTone; text: string };

export function useNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const timer = useRef<number | null>(null);
  const showNotice = useCallback((tone: NoticeTone, text: string) => {
    setNotice({ tone, text });
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(null), 6500);
  }, []);
  return { notice, showNotice, clearNotice: () => setNotice(null) };
}

export function NoticeBar({ notice }: { notice: Notice | null }) {
  if (!notice) return null;
  const cls =
    notice.tone === "success"
      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
      : notice.tone === "error"
        ? "border-rose-400/30 bg-rose-400/10 text-rose-200"
        : "border-cyan-400/30 bg-cyan-400/10 text-cyan-200";
  const Icon = notice.tone === "success" ? CheckCircle2 : notice.tone === "error" ? AlertCircle : Info;
  return (
    <div className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-[12px] font-medium ${cls}`} role="status">
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="leading-relaxed">{notice.text}</span>
    </div>
  );
}

export const inputClass =
  "h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 text-[13px] text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-emerald-400/40 focus:bg-white/[0.05] disabled:opacity-50";

export const textareaClass =
  "w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-[13px] leading-relaxed text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-emerald-400/40 focus:bg-white/[0.05] disabled:opacity-50";

export const selectClass =
  "h-10 w-full appearance-none rounded-xl border border-white/[0.08] bg-[#071c16] px-3 text-[13px] text-slate-100 outline-none transition focus:border-emerald-400/40 disabled:opacity-50";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[11.5px] font-semibold text-slate-300">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[10.5px] leading-relaxed text-slate-500">{hint}</span> : null}
    </label>
  );
}

export function SwitchRow({
  label,
  hint,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-left transition hover:border-white/[0.12] hover:bg-white/[0.035] disabled:opacity-50"
    >
      <span className="min-w-0">
        <span className="block text-[12px] font-semibold text-slate-200">{label}</span>
        {hint ? <span className="mt-0.5 block text-[10.5px] leading-snug text-slate-500">{hint}</span> : null}
      </span>
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? "bg-emerald-400" : "bg-white/10"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? "left-[18px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}

export function SectionCard({
  title,
  description,
  icon: Icon,
  children,
  right,
  className = "",
}: {
  title: string;
  description?: string;
  icon?: typeof Info;
  children: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          {Icon ? (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300">
              <Icon className="h-4 w-4" />
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-bold text-white">{title}</h2>
            {description ? <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-400">{description}</p> : null}
          </div>
        </div>
        {right ? <div className="shrink-0">{right}</div> : null}
      </div>
      {children}
    </section>
  );
}
