import { ReturnCalculator } from "@/components/site/ReturnCalculator";
import { SectionHeading, gradientText } from "./SectionHeading";

export function CalculatorSection() {
  return (
    <section
      id="calculator"
      className="relative overflow-hidden border-y border-white/[0.06] bg-gradient-to-b from-ink-900 to-ink-950 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div aria-hidden className="home-grid-bg pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Planning tool"
          title={
            <>
              Calculate Your <span className={gradientText}>Returns</span>
            </>
          }
          subtitle="See exactly how much you can earn with Recoverly AI's automated trading system. Select your plan and investment amount to calculate your potential returns."
        />
        <div className="mt-12">
          <ReturnCalculator />
        </div>
        <p className="mt-6 text-center text-[11px] text-slate-500">
          *Returns are calculated based on selected plan rates. Past performance does not guarantee future results.
        </p>
      </div>
    </section>
  );
}
