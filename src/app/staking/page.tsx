import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Calculator, CheckCircle2, Coins, Cpu, Lock, PiggyBank, ShieldCheck, TrendingUp, Wallet, Zap } from "lucide-react";
import { ExchangePage, exchangePageMetadata } from "@/components/site/ExchangePage";

export const metadata = exchangePageMetadata("Crypto Staking Pools", "Stake USDT, BTC, ETH and SOL in transparent pools with daily rewards credited to your balance.", "/staking");
export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: PiggyBank, title: "Flexible USDT Vault", body: "No lock-up period — withdraw your principal whenever you choose." },
  { icon: Lock, title: "Fixed-Term Pools", body: "Higher rates for 14–30 day commitments with automatic principal return." },
  { icon: ShieldCheck, title: "Verified Access", body: "Complete KYC once to unlock staking and instant withdrawals." },
];

export default async function Page() {
  return (
    <ExchangePage
      eyebrow="Staking"
      title="Crypto Staking Pools"
      subtitle="Stake USDT, BTC, ETH and SOL in transparent pools with daily rewards credited to your balance."
      description="Choose flexible or fixed-term staking pools, see the exact daily percentage rate before you confirm, and collect rewards every 24 hours. Principal is returned when a locked term completes, or on demand for flexible vaults."
      path="/staking"
      heroStats={[{ value: "Up to 21%", label: "APR on SOL" }, { value: "Daily", label: "Reward credits" }, { value: "4", label: "Supported pools" }]}
      features={FEATURES}
    >
      <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/app/staking" className="btn-ghost px-5 py-2.5 text-xs">Flexible USDT Vault <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/app/staking" className="btn-ghost px-5 py-2.5 text-xs">Fixed-Term Pools <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/app/settings?tab=kyc" className="btn-ghost px-5 py-2.5 text-xs">Verified Access <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </ExchangePage>
  );
}
