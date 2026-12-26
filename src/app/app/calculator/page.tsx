import { IncomeCalculator } from "@/components/site/IncomeCalculator";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Income Calculator" };
export const dynamic = "force-dynamic";

export default async function AppCalculatorPage() {
  await requireUser();
  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Recoverly Earn</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Daily income calculator</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Model your daily percentage income from staking, cloud mining and automated allocations.
        </p>
      </div>
      <IncomeCalculator embedded />
    </div>
  );
}
