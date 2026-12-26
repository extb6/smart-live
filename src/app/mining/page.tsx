import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Calculator, CheckCircle2, Coins, Cpu, Lock, PiggyBank, ShieldCheck, TrendingUp, Wallet, Zap } from "lucide-react";
import { ExchangePage, exchangePageMetadata } from "@/components/site/ExchangePage";

export const metadata = exchangePageMetadata("Cloud Mining Contracts", "Mine Bitcoin, Litecoin and Dogecoin without buying or maintaining hardware.", "/mining");
export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: Cpu, title: "Managed Hashrate", body: "Enterprise mining clusters with power and maintenance handled for you." },
  { icon: Zap, title: "Daily Payouts", body: "Mining rewards hit your available balance on a daily schedule." },
  { icon: TrendingUp, title: "Transparent Terms", body: "See daily rate, contract duration and principal before activating." },
];

export default async function Page() {
  return (
    <ExchangePage
      eyebrow="Cloud Mining"
      title="Cloud Mining Contracts"
      subtitle="Mine Bitcoin, Litecoin and Dogecoin without buying or maintaining hardware."
      description="Recoverly Cloud Mining allocates professional hashrate to your account. Each contract publishes its hashrate, daily percentage payout and term up front, with rewards credited automatically every day."
      path="/mining"
      heroStats={[{ value: "1.2 GH/s", label: "DogeHash Turbo" }, { value: "1.15%/day", label: "BTC Hash Pro" }, { value: "Zero", label: "Hardware setup" }]}
      features={FEATURES}
    >
      <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/app/mining" className="btn-ghost px-5 py-2.5 text-xs">Managed Hashrate <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/app/mining" className="btn-ghost px-5 py-2.5 text-xs">Daily Payouts <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/app/mining" className="btn-ghost px-5 py-2.5 text-xs">Transparent Terms <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </ExchangePage>
  );
}
