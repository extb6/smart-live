import { Calculator } from "lucide-react";
import { ExchangePage, exchangePageMetadata } from "@/components/site/ExchangePage";
import { IncomeCalculator } from "@/components/site/IncomeCalculator";

export const metadata = exchangePageMetadata(
  "Daily Income Calculator",
  "Project daily, monthly and term-end income from Recoverly staking, cloud mining and auto yield plans.",
  "/calculator",
);
export const dynamic = "force-dynamic";

export default async function Page() {
  return (
    <ExchangePage
      eyebrow="Earn Planner"
      title="See what your capital can earn daily"
      subtitle="Model daily percentage income across staking, cloud mining and managed allocations before you commit."
      description="Adjust your allocation, product and duration to preview estimated daily rewards, 30-day income and projected term-end value."
      path="/calculator"
      features={[
        { icon: Calculator, title: "Instant projections", body: "Compare daily rates across every Recoverly income product in seconds." },
      ]}
      ctaLabel="Start earning daily"
      ctaHref="/app/staking"
    >
      <IncomeCalculator />
    </ExchangePage>
  );
}
