import { TradingTerminal } from "@/components/site/TradingTerminal";
import { SectionHeading, gradientText } from "./SectionHeading";

export function TradeSection() {
  return (
    <section id="trade" className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
      <div aria-hidden className="home-glow right-[-10%] top-1/3 h-80 w-80 bg-vx-accent/10" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Trading terminal"
          title={
            <>
              Trade <span className={gradientText}>Futures &amp; Forex</span>
            </>
          }
          subtitle="Access global markets with our professional trading terminal. Trade crypto futures, forex pairs, and commodities with institutional-grade tools and execution."
        />
        <div className="mt-12">
          <TradingTerminal />
        </div>
      </div>
    </section>
  );
}
