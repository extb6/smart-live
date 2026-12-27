import Link from "next/link";
import { Check, Layers } from "lucide-react";
import { PLAN_PERKS } from "./home-data";

export type PlanCardData = {
  id: string;
  sector: string;
  name: string;
  amount: string;
  daily: string;
  duration: string;
  payouts: string;
  level: string;
  href: string;
  featured?: boolean;
  badge?: string;
};

export function PlanCard({ plan }: { plan: PlanCardData }) {
  const featured = Boolean(plan.featured);
  return (
    <div
      className={`relative flex h-full flex-col rounded-2xl border ${
        featured
          ? "border-vx-primary/60 shadow-[0_0_60px_-18px_rgba(16,217,140,0.55)]"
          : "border-vx-border"
      } bg-gradient-to-b ${
        featured ? "from-vx-primary/25 via-vx-primary/5" : "from-vx-primary/10 via-transparent"
      } to-ink-850 p-6 transition duration-300 hover:-translate-y-1 hover:border-vx-primary/50`}
    >
      {plan.badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-vx-primary to-vx-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">
          {plan.badge}
        </span>
      )}

      <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-vx-border bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-vx-mutedfg">
        <Layers className="h-3 w-3 text-vx-primary" /> {plan.sector}
      </span>
      <h3 className="mt-4 text-lg font-bold text-white">{plan.name}</h3>
      <p className="mt-1 font-mono text-sm text-vx-mutedfg">{plan.amount}</p>

      <div className="mt-5 rounded-xl border border-white/[0.06] bg-black/25 p-4 text-center">
        <p className="text-[10px] uppercase tracking-widest text-vx-mutedfg">Daily Return</p>
        <p className="mt-1 bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text font-mono text-3xl font-bold text-transparent">
          {plan.daily}
        </p>
      </div>

      <dl className="mt-4 space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <dt className="text-vx-mutedfg">Duration</dt>
          <dd className="font-semibold text-white">{plan.duration}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-vx-mutedfg">Payouts</dt>
          <dd className="font-semibold text-white">{plan.payouts}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-vx-mutedfg">Required level</dt>
          <dd className="font-semibold text-vx-accent">{plan.level}</dd>
        </div>
      </dl>

      <ul className="mt-5 space-y-2 border-t border-white/[0.06] pt-4 text-xs text-slate-300">
        {PLAN_PERKS.map((f) => (
          <li key={f} className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 shrink-0 text-vx-primary" /> {f}
          </li>
        ))}
      </ul>

      <Link
        href={plan.href}
        className={`mt-6 inline-flex h-10 items-center justify-center rounded-lg text-sm font-semibold transition ${
          featured
            ? "bg-gradient-to-r from-vx-primary to-vx-accent text-white hover:opacity-90"
            : "border border-vx-border bg-white/[0.03] text-white hover:border-vx-primary/50"
        }`}
      >
        Get Started
      </Link>
    </div>
  );
}
