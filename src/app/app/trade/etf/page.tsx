import { DeskTerminal } from "@/components/app/DeskTerminal";

export const metadata = { title: "ETF Trading Terminal" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return (
    <DeskTerminal
      slug="etf"
      title="ETF Trading Terminal"
      tagline="Trade thematic and index ETFs from one professional order ticket with live market depth."
      category="ETFs"
      accent="#0ea5e9"
    />
  );
}
