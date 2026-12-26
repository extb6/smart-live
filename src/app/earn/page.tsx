import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Calculator, CheckCircle2, Coins, Cpu, Lock, PiggyBank, ShieldCheck, TrendingUp, Wallet, Zap } from "lucide-react";
import { ExchangePage, exchangePageMetadata } from "@/components/site/ExchangePage";

export const metadata = exchangePageMetadata("Recoverly Earn — Daily Percentage Income", "Build a daily income stream with staking pools, cloud mining rigs and automated allocation plans.", "/earn");
export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: Coins, title: "Crypto Staking", body: "Earn up to 21% APR across USDT, BTC, ETH and SOL with flexible or fixed lock pools." },
  { icon: Cpu, title: "Cloud Mining", body: "Rent managed hashrate for BTC, LTC and DOGE with daily mining payouts." },
  { icon: Zap, title: "Auto Yield Plans", body: "Managed allocations with daily, weekly or monthly percentage payouts and capital return." },
  { icon: Calculator, title: "Income Planner", body: "Model daily, monthly and term-end income before allocating capital." },
];

export default async function Page() {
  return (
    <ExchangePage
      eyebrow="Recoverly Earn"
      title="Recoverly Earn — Daily Percentage Income"
      subtitle="Build a daily income stream with staking pools, cloud mining rigs and automated allocation plans."
      description="Recoverly Earn unifies every passive-income product in one account. Allocate to staking pools, deploy cloud hashrate, or activate managed bots and track every daily credit in real time."
      path="/earn"
      heroStats={[{ value: "0.05%–1.40%", label: "Daily yield range" }, { value: "24 hours", label: "Reward cadence" }, { value: "3", label: "Income engines" }]}
      features={FEATURES}
    >
      <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/staking" className="btn-ghost px-5 py-2.5 text-xs">Crypto Staking <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/mining" className="btn-ghost px-5 py-2.5 text-xs">Cloud Mining <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/plans" className="btn-ghost px-5 py-2.5 text-xs">Auto Yield Plans <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/calculator" className="btn-ghost px-5 py-2.5 text-xs">Income Planner <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </ExchangePage>
  );
}
