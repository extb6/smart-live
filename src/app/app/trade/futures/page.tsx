import { DeskTerminal } from "@/components/app/DeskTerminal";

export const metadata = { title: "Futures Trading Terminal" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return (
    <DeskTerminal
      slug="futures"
      title="Futures Trading Terminal"
      tagline="Trade leveraged crypto, index and commodity futures with live charts, order previews and real-time P&L."
      category="Futures"
      accent="#34f0a8"
    />
  );
}
