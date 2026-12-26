import { DeskTerminal } from "@/components/app/DeskTerminal";

export const metadata = { title: "Bonds Trading Terminal" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return (
    <DeskTerminal
      slug="bonds"
      title="Bonds Trading Terminal"
      tagline="Trade government and corporate bond instruments with defined durations and transparent pricing."
      category="Bonds"
      accent="#fbbf24"
    />
  );
}
