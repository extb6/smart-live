import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Calculator, CheckCircle2, Coins, Cpu, Lock, PiggyBank, ShieldCheck, TrendingUp, Wallet, Zap } from "lucide-react";
import { ExchangePage, exchangePageMetadata } from "@/components/site/ExchangePage";

export const metadata = exchangePageMetadata("Security & Verification", "KYC-gated trading, proof-backed deposits and user-controlled payout wallets.", "/security");
export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: ShieldCheck, title: "Identity Verification", body: "Upload a government ID and selfie to unlock trading desks, mining, staking and withdrawals." },
  { icon: CheckCircle2, title: "Deposit Proof", body: "Every deposit requires a payment screenshot before submission, visible to review teams." },
  { icon: Wallet, title: "Saved Payout Wallets", body: "Store addresses by asset and network, or paste a one-time address." },
  { icon: Lock, title: "Session Protection", body: "Signed HTTP-only cookies, bcrypt hashing and instant notifications on sensitive changes." },
];

export default async function Page() {
  return (
    <ExchangePage
      eyebrow="Trust & Safety"
      title="Security & Verification"
      subtitle="KYC-gated trading, proof-backed deposits and user-controlled payout wallets."
      description="Recoverly protects accounts with signed HTTP-only sessions, hashed credentials, mandatory identity verification for trading and withdrawals, and explicit destination wallet controls."
      path="/security"
      heroStats={[{ value: "KYC", label: "Trade & withdraw gate" }, { value: "24h", label: "Review window" }, { value: "100%", label: "Proof-backed deposits" }]}
      features={FEATURES}
    >
      <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/app/settings?tab=kyc" className="btn-ghost px-5 py-2.5 text-xs">Identity Verification <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/app/deposits" className="btn-ghost px-5 py-2.5 text-xs">Deposit Proof <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/app/wallets" className="btn-ghost px-5 py-2.5 text-xs">Saved Payout Wallets <ArrowRight className="h-3.5 w-3.5" /></Link>
          <Link href="/app/settings?tab=security" className="btn-ghost px-5 py-2.5 text-xs">Session Protection <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </ExchangePage>
  );
}
