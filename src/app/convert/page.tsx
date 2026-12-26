import { ArrowLeftRight } from "lucide-react";
import { ExchangePage, exchangePageMetadata } from "@/components/site/ExchangePage";
import { ConvertEstimator } from "@/components/site/ConvertEstimator";

export const metadata = exchangePageMetadata(
  "Instant Crypto Convert",
  "Estimate instant conversions between BTC, ETH, SOL, USDT, USDC, LTC and DOGE on Recoverly.",
  "/convert",
);
export const dynamic = "force-dynamic";

export default async function Page() {
  return (
    <ExchangePage
      eyebrow="Convert"
      title="Switch assets in seconds"
      subtitle="Preview exchange rates across major crypto assets before placing an order on the trading desk."
      description="Use the estimator below to plan conversions, or open the full trading terminal for live order execution, charts and position management."
      path="/convert"
      features={[
        { icon: ArrowLeftRight, title: "Deep liquidity", body: "Trade major pairs with transparent pricing and instant order previews." },
      ]}
      ctaLabel="Open trading terminal"
      ctaHref="/app/trade/margin"
    >
      <ConvertEstimator />
    </ExchangePage>
  );
}
