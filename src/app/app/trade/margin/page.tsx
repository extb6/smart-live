import { DeskTerminal } from "@/components/app/DeskTerminal";

export const metadata = { title: "Crypto Margin Terminal" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return (
    <DeskTerminal
      slug="margin"
      title="Crypto Margin Terminal"
      tagline="Go long or short on BTC, ETH and major crypto markets with isolated margin and liquidation protection."
      category="Crypto"
      accent="#22d3ee"
    />
  );
}
