import { DeskTerminal } from "@/components/app/DeskTerminal";

export const metadata = { title: "Forex Trading Terminal" };
export const dynamic = "force-dynamic";

export default async function Page() {
  return (
    <DeskTerminal
      slug="forex"
      title="Forex Trading Terminal"
      tagline="Trade major and minor currency pairs with pip-level pricing, leverage control and instant settlement."
      category="Forex"
      accent="#10d98c"
    />
  );
}
