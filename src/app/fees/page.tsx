import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Calculator, CheckCircle2, Coins, Cpu, Lock, PiggyBank, ShieldCheck, TrendingUp, Wallet, Zap } from "lucide-react";
import { ExchangePage, exchangePageMetadata } from "@/components/site/ExchangePage";

export const metadata = exchangePageMetadata("Transparent Fee Schedule", "Clear trading, deposit, withdrawal and conversion fees — no hidden charges.", "/fees");
export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: BarChart3, title: "Trading", body: "Low maker/taker fee on every desk, displayed before order confirmation." },
  { icon: Wallet, title: "Deposits & Withdrawals", body: "Method-specific network fees shown up front with full transaction history." },
  { icon: Coins, title: "Staking & Mining", body: "Zero management fee — the published daily rate is what you earn." },
];

export default async function Page() {
  return (
    <ExchangePage
      eyebrow="Pricing"
      title="Transparent Fee Schedule"
      subtitle="Clear trading, deposit, withdrawal and conversion fees — no hidden charges."
      description="All fees are shown on the order ticket or payout form before you confirm. Admins can adjust platform settings instantly, and every transaction is recorded in your ledger."
      path="/fees"
      heroStats={[{ value: "0.05%", label: "Trading fee" }, { value: "1%", label: "Withdrawal fee" }, { value: "$0", label: "Account fee" }]}
      features={FEATURES}
    >
      <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/app/trade" className="btn-ghost px-5 py-2.5 text-xs">Trading <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/app/withdrawals" className="btn-ghost px-5 py-2.5 text-xs">Deposits & Withdrawals <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/earn" className="btn-ghost px-5 py-2.5 text-xs">Staking & Mining <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </ExchangePage>
  );
}
