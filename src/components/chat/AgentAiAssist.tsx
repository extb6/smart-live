"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, FileCheck2, Languages, Loader2, RefreshCw, Sparkles, Wand2, X } from "lucide-react";

type Suggestion = { tone: string; label: string; text: string };
type AssistResult = {
  suggestions: Suggestion[];
  corrected: string;
  notes: string[];
  issues: string[];
  clarityScore: number;
  translation: string;
  usedLlm: boolean;
  detectedLanguage: string;
};

type Mode = "suggest" | "rewrite" | "clarify" | "translate";

const MODES: { id: Mode; label: string; icon: typeof Sparkles }[] = [
  { id: "suggest", label: "Suggest replies", icon: Sparkles },
  { id: "rewrite", label: "Improve draft", icon: Wand2 },
  { id: "clarify", label: "Clarity check", icon: FileCheck2 },
  { id: "translate", label: "Translate to English", icon: Languages },
];

export function AgentAiAssist({
  conversationId,
  draft,
  onInsert,
  onClose,
}: {
  conversationId: number;
  draft: string;
  onInsert: (text: string) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<Mode>("suggest");
  const [instruction, setInstruction] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AssistResult | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const reqRef = useRef(0);

  const run = useCallback(
    async (nextMode: Mode, nextInstruction = instruction) => {
      if (!conversationId) return;
      const reqId = ++reqRef.current;
      setMode(nextMode);
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/chat/agent/assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversationId, mode: nextMode, draft, instruction: nextMode === "suggest" ? nextInstruction : "" }),
        });
        const data = await res.json();
        if (reqId !== reqRef.current) return;
        if (!res.ok || !data.ok) throw new Error(data.error || "AI assist failed");
        setResult(data.result as AssistResult);
      } catch (err) {
        if (reqId === reqRef.current) setError(err instanceof Error ? err.message : "AI assist is unavailable right now.");
      } finally {
        if (reqId === reqRef.current) setLoading(false);
      }
    },
    [conversationId, draft, instruction],
  );

  // Generate initial suggestions when the panel opens.
  useEffect(() => {
    void run("suggest", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? "" : c)), 1400);
    } catch {
      /* ignore */
    }
  }

  const score = result?.clarityScore ?? 0;
  const scoreColor = score >= 85 ? "text-emerald-300" : score >= 65 ? "text-amber-300" : "text-rose-300";
  const scoreBar = score >= 85 ? "bg-emerald-400" : score >= 65 ? "bg-amber-400" : "bg-rose-400";

  return (
    <div className="flex max-h-[min(560px,64vh)] w-full flex-col overflow-hidden rounded-2xl border border-emerald-400/20 bg-[#071c16] shadow-[0_28px_80px_-20px_rgba(0,0,0,0.95)]">
      <div className="flex shrink-0 items-center justify-between border-b border-white/[0.07] px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400/25 to-cyan-400/20 text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-[12.5px] font-bold leading-tight text-white">AI Reply Assistant</p>
            <p className="text-[10px] leading-tight text-slate-500">Clear, accurate replies grounded in Recoverly knowledge</p>
          </div>
        </div>
        <button type="button" onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-white" aria-label="Close AI assist">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="shrink-0 border-b border-white/[0.06] px-3 py-2.5">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                disabled={loading}
                onClick={() => void run(m.id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[10.5px] font-semibold transition disabled:opacity-50 ${
                  active ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200" : "border-white/[0.07] bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white"
                }`}
              >
                <Icon className="h-3 w-3" /> {m.label}
              </button>
            );
          })}
        </div>
        {mode === "suggest" ? (
          <div className="mt-2 flex gap-1.5">
            <input
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void run("suggest", instruction);
                }
              }}
              placeholder="Optional: tell AI what to include in the reply…"
              className="h-8 min-w-0 flex-1 rounded-lg border border-white/10 bg-black/25 px-2.5 text-[11.5px] text-white outline-none placeholder:text-slate-600 focus:border-emerald-400/40"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => void run("suggest", instruction)}
              className="flex h-8 shrink-0 items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-400/20 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />} Generate
            </button>
          </div>
        ) : null}
      </div>

      <div className="agent-scroll flex-1 space-y-3 overflow-y-auto p-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-300" />
            <p className="text-[11.5px] text-slate-400">Crafting suggestions for this visitor…</p>
          </div>
        ) : null}
        {error && !loading ? (
          <div className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2.5 text-[11.5px] text-rose-200">
            {error}
            <button type="button" onClick={() => void run(mode)} className="ml-2 font-semibold underline">Retry</button>
          </div>
        ) : null}
        {!loading && !error && result ? (
          <>
            {result.issues.length > 0 || mode === "clarify" || mode === "rewrite" ? (
              <div className="rounded-xl border border-white/[0.07] bg-black/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Clarity score</p>
                  <span className={`font-mono text-sm font-bold ${scoreColor}`}>{score}/100</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className={`h-full rounded-full ${scoreBar} transition-all`} style={{ width: `${score}%` }} />
                </div>
                {result.issues.length ? (
                  <ul className="mt-2.5 space-y-1.5">
                    {result.issues.map((issue, i) => (
                      <li key={i} className="flex gap-1.5 text-[11px] leading-relaxed text-amber-200/85">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-300" /> {issue}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-[11px] text-emerald-300/80">Looks clear and visitor-friendly — no issues found.</p>
                )}
              </div>
            ) : null}

            {result.corrected && (mode === "rewrite" || mode === "clarify") ? (
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Polished draft</p>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => void copy(result.corrected, "corrected")} className="flex h-6 items-center gap-1 rounded-md bg-white/[0.06] px-2 text-[10px] font-semibold text-slate-300 hover:text-white">
                      {copied === "corrected" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />} Copy
                    </button>
                    <button type="button" onClick={() => onInsert(result.corrected)} className="flex h-6 items-center rounded-md bg-emerald-400 px-2.5 text-[10px] font-bold text-[#03110f] hover:brightness-110">
                      Use
                    </button>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[12px] leading-relaxed text-emerald-50/90">{result.corrected}</p>
              </div>
            ) : null}

            {result.translation ? (
              <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">English translation</p>
                  <button type="button" onClick={() => onInsert(result.translation)} className="flex h-6 items-center rounded-md bg-cyan-300 px-2.5 text-[10px] font-bold text-[#03110f] hover:brightness-110">
                    Use
                  </button>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[12px] leading-relaxed text-cyan-50/90">{result.translation}</p>
              </div>
            ) : null}

            {result.suggestions.map((s, i) => (
              <div key={`${s.tone}-${i}`} className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 transition hover:border-emerald-400/25">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    <Sparkles className="h-2.5 w-2.5 text-emerald-300" /> {s.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => void copy(s.text, `s${i}`)} className="flex h-6 items-center gap-1 rounded-md bg-white/[0.06] px-2 text-[10px] font-semibold text-slate-300 hover:text-white">
                      {copied === `s${i}` ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />} Copy
                    </button>
                    <button type="button" onClick={() => onInsert(s.text)} className="flex h-6 items-center rounded-md bg-emerald-400 px-2.5 text-[10px] font-bold text-[#03110f] hover:brightness-110">
                      Insert
                    </button>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[12px] leading-relaxed text-slate-200">{s.text}</p>
              </div>
            ))}

            {result.notes.length ? (
              <div className="rounded-xl border border-white/[0.05] bg-black/15 px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Writing tips</p>
                <ul className="mt-1.5 space-y-1">
                  {result.notes.map((n, i) => (
                    <li key={i} className="flex gap-1.5 text-[11px] leading-relaxed text-slate-400">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400/70" /> {n}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-white/[0.06] px-3.5 py-2 text-[9.5px] text-slate-500">
        <span>Review before sending — you stay in control.</span>
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-semibold uppercase tracking-wider text-slate-400">{result?.usedLlm ? "AI model" : "Knowledge base"}</span>
      </div>
    </div>
  );
}
