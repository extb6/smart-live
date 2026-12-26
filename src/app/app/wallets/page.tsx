import { requireUser } from "@/lib/auth";
import { getSavedWallets } from "@/app/actions/wallets";
import { WalletManager } from "@/components/app/WalletManager";

export const metadata = { title: "Saved Wallets" };
export const dynamic = "force-dynamic";

export default async function WalletsPage() {
  const user = await requireUser();
  const wallets = await getSavedWallets(user.id);
  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Payout preferences</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Saved withdrawal wallets</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Store your preferred receiving addresses once and select them when requesting a withdrawal, or paste an address directly.
        </p>
      </div>
      <WalletManager wallets={wallets} />
    </div>
  );
}
