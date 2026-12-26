import Link from "next/link";
import { Coins, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getStakingPlans, getUserStaking } from "@/lib/crypto-earn";
import { kycBlockMessage } from "@/lib/kyc";
import { money } from "@/lib/format";
import { activateStakingAction, closeStakingAction } from "@/app/actions/crypto-earn";
import { EarnPlanCard } from "@/components/app/EarnPlanCard";
import { EmptyState, Panel, StatTile } from "@/components/ui/DashboardUI";

export const metadata = { title: "Crypto Staking" };
export const dynamic = "force-dynamic";

export default async function StakingPage() {
  const user = await requireUser();
  const [plans, positions, settings, kycMsg] = await Promise.all([
    getStakingPlans(),
    getUserStaking(user.id),
    getSettings(),
    kycBlockMessage(user, "staking"),
  ]);
  const active = positions.filter((p) => p.status === "active");
  const staked = active.reduce((s, p) => s + p.amount, 0);
  const earned = positions.reduce((s, p) => s + p.earned, 0);
  const daily = active.reduce((s, p) => s + (p.amount * p.rate) / 100, 0);
  const disabled = settings.staking_enabled === "false";

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Recoverly Earn · Staking</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Stake crypto, earn daily</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Put your assets to work in audited yield pools. Rewards accrue every 24 hours and credit directly to your available balance.
        </p>
      </div>

      {kycMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neon-amber/30 bg-neon-amber/[0.07] px-4 py-3 text-xs text-neon-amber">
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0" /> {kycMsg}</span>
          <Link href="/app/settings?tab=kyc" className="font-semibold underline underline-offset-2">Verify identity</Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Currently staked" value={money(staked)} icon={Coins} accent="text-brand-bright" />
        <StatTile label="Daily rewards" value={money(daily)} icon={TrendingUp} accent="text-neon-lime" />
        <StatTile label="Total earned" value={money(earned)} icon={Sparkles} accent="text-neon-cyan" />
      </div>

      <Panel title="Available staking pools" subtitle="Choose an asset and allocation. Daily percentage income is credited automatically.">
        {disabled ? (
          <p className="py-8 text-center text-sm text-slate-400">Staking is temporarily paused by the platform.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {plans.map((p) => (
              <EarnPlanCard
                key={p.id}
                action={activateStakingAction}
                cta="Stake now"
                plan={{
                  id: p.id,
                  name: p.name,
                  coin: p.coin,
                  headline: `${p.apr}% APR`,
                  subline: p.lock_days ? `${p.lock_days}-day lock` : "Flexible · no lock",
                  dailyRate: p.daily_rate,
                  min: p.min_amount,
                  max: p.max_amount,
                  badge: p.coin,
                }}
              />
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Your staking positions" subtitle="Track active allocations, accrued rewards and completed cycles.">
        {positions.length === 0 ? (
          <EmptyState icon={Coins} title="No staking positions yet" description="Activate a pool above to start earning daily staking rewards." />
        ) : (
          <div className="space-y-3">
            {positions.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 p-4">
                <div>
                  <p className="text-sm font-semibold text-white">{p.plan_name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {money(p.amount)} · {p.rate}% / day · earned {money(p.earned)} · ends {new Date(p.ends_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${p.status === "active" ? "border-brand/30 bg-brand/10 text-brand-bright" : "border-white/10 text-slate-400"}`}>
                    {p.status}
                  </span>
                  {p.status === "active" && (
                    <form action={closeStakingAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className="text-[11px] font-semibold text-slate-400 hover:text-neon-red">Unstake principal</button>
                    </form>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
