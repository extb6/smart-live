import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Calculator, CheckCircle2, Coins, Cpu, Lock, PiggyBank, ShieldCheck, TrendingUp, Wallet, Zap } from "lucide-react";
import { ExchangePage, exchangePageMetadata } from "@/components/site/ExchangePage";

export const metadata = exchangePageMetadata("Recoverly Academy", "Practical guides for crypto futures, margin, staking, mining and risk management.", "/academy");
export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: BookOpen, title: "Trading Basics", body: "Understand long/short orders, leverage, margin and liquidation pricing." },
  { icon: PiggyBank, title: "Staking Explained", body: "Compare APR, daily rates, lock periods and principal return." },
  { icon: Cpu, title: "Cloud Mining 101", body: "Learn how hashrate, difficulty and daily payouts work." },
  { icon: ShieldCheck, title: "KYC & Safe Withdrawals", body: "Verify once and protect your payout destinations." },
];

export default async function Page() {
  return (
    <ExchangePage
      eyebrow="Learn to Trade"
      title="Recoverly Academy"
      subtitle="Practical guides for crypto futures, margin, staking, mining and risk management."
      description="Build confidence before committing capital. Learn how each desk works, how daily percentage income accrues, and how to manage risk across volatile markets."
      path="/academy"
      heroStats={[{ value: "5", label: "Desk guides" }, { value: "3", label: "Earn modules" }, { value: "24/7", label: "Live chat help" }]}
      features={FEATURES}
    >
      <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/app/trade/futures" className="btn-ghost px-5 py-2.5 text-xs">Trading Basics <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/staking" className="btn-ghost px-5 py-2.5 text-xs">Staking Explained <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/mining" className="btn-ghost px-5 py-2.5 text-xs">Cloud Mining 101 <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/security" className="btn-ghost px-5 py-2.5 text-xs">KYC & Safe Withdrawals <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </ExchangePage>
  );
}
