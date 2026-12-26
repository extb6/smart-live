import { Coins, Cpu } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getMiningPlans, getStakingPlans } from "@/lib/crypto-earn";
import { saveEarnSettingsAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";
import { PageHeader } from "@/components/ui/DashboardUI";

export const metadata = { title: "Admin · Mining & Staking" };
export const dynamic = "force-dynamic";

export default async function AdminCryptoEarnPage() {
  await requireAdmin();
  const [s, staking, mining] = await Promise.all([getSettings(), getStakingPlans(), getMiningPlans()]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Daily income engine"
        title="Mining & staking"
        description="Toggle crypto earning modules and review the yield pools and cloud mining contracts available to users. Daily rewards are credited automatically by the accrual engine."
      />
      <section className="neon-card max-w-3xl p-5 sm:p-6">
        <AdminForm action={saveEarnSettingsAction}>
          <div className="grid gap-3 sm:grid-cols-2">
            <CheckRow name="staking_enabled" label="Enable staking pools" checked={s.staking_enabled !== "false"} />
            <CheckRow name="mining_enabled" label="Enable cloud mining" checked={s.mining_enabled !== "false"} />
          </div>
        </AdminForm>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="neon-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Coins className="h-4 w-4 text-brand-bright" /> Staking pools ({staking.length})</h2>
          <div className="mt-4 space-y-2">
            {staking.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3 py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-white">{p.name}</p>
                  <p className="text-[11px] text-slate-500">{p.coin} · {p.apr}% APR · {p.daily_rate}%/day · lock {p.lock_days}d</p>
                </div>
                <span className="font-mono text-brand-bright">${p.min_amount}–${p.max_amount}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="neon-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white"><Cpu className="h-4 w-4 text-brand-bright" /> Cloud mining rigs ({mining.length})</h2>
          <div className="mt-4 space-y-2">
            {mining.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/25 px-3 py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-white">{p.name}</p>
                  <p className="text-[11px] text-slate-500">{p.coin} · {p.hashrate} · {p.daily_rate}%/day · {p.duration_days}d</p>
                </div>
                <span className="font-mono text-brand-bright">${p.min_amount}–${p.max_amount}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
