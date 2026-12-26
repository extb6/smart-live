"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, AlertCircle, Sparkles, Zap } from "lucide-react";
import { SubmitButton } from "@/components/app/SubmitButton";
import { money } from "@/lib/format";

export type EarnPlanView = {
  id: number;
  name: string;
  coin: string;
  headline: string;
  subline: string;
  dailyRate: number;
  min: number;
  max: number;
  badge: string;
  accent?: string;
};

export function EarnPlanCard({
  plan,
  action,
  planField = "plan_id",
  cta = "Start earning",
}: {
  plan: EarnPlanView;
  action: (prev: { error?: string; success?: string }, formData: FormData) => Promise<{ error?: string; success?: string }>;
  planField?: string;
  cta?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const [amount, setAmount] = useState(String(plan.min));
  const daily = (Number(amount) * plan.dailyRate) / 100;
  return (
    <form action={formAction} className="neon-card flex flex-col justify-between p-5">
      <input type="hidden" name={planField} value={plan.id} />
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="badge border-brand/25 bg-brand/10 text-brand-bright">{plan.badge}</span>
            <h3 className="mt-3 text-lg font-bold text-white">{plan.name}</h3>
            <p className="mt-0.5 text-xs text-slate-400">{plan.coin} · {plan.subline}</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand-bright">
            {plan.accent === "mining" ? <Zap className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
          </span>
        </div>
        <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-3">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">{plan.headline}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-brand-bright">{plan.dailyRate}% <span className="text-xs font-normal text-slate-400">/ day</span></p>
        </div>
        <label className="mt-4 block">
          <span className="label">Allocation (USD)</span>
          <input
            name="amount"
            type="number"
            min={plan.min}
            max={plan.max}
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="input font-mono"
            required
          />
          <p className="mt-1.5 text-[11px] text-slate-500">
            Min {money(plan.min)} · Max {money(plan.max)}
          </p>
        </label>
        <p className="mt-2 text-[11px] text-slate-400">
          Estimated daily income: <span className="font-mono font-semibold text-brand-bright">{money(Number.isFinite(daily) ? daily : 0)}</span>
        </p>
      </div>
      <div className="mt-4 space-y-2">
        {state.error && (
          <p className="flex items-start gap-1.5 rounded-lg border border-neon-red/30 bg-neon-red/10 px-2.5 py-2 text-[11px] text-neon-red">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.error}
          </p>
        )}
        {state.success && (
          <p className="flex items-start gap-1.5 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-2.5 py-2 text-[11px] text-neon-lime">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.success}
          </p>
        )}
        <SubmitButton className="btn-primary w-full" pendingText="Activating...">
          {cta}
        </SubmitButton>
      </div>
    </form>
  );
}
