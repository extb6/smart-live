import { Reveal } from "@/components/site/Reveal";
import { SectionHeading, gradientText } from "./SectionHeading";
import { STEPS } from "./home-data";

export function StepsSection() {
  return (
    <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-24">
      <div aria-hidden className="home-grid-bg pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              From sign-up to <span className={gradientText}>payouts</span> in minutes
            </>
          }
          subtitle="Three simple steps separate you from automated trading. No paperwork marathons, no hidden conditions."
        />

        <div className="relative mt-12 grid gap-5 md:grid-cols-3">
          <div
            aria-hidden
            className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px bg-gradient-to-r from-transparent via-vx-primary/40 to-transparent md:block"
          />
          {STEPS.map((s, i) => (
            <Reveal key={s.step} delay={i * 90}>
              <div className="home-card group relative h-full rounded-2xl border border-vx-border bg-ink-850/80 p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-vx-primary/15 text-vx-primary transition group-hover:bg-vx-primary/25">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-semibold tracking-[0.2em] text-vx-primary/70">{s.step}</span>
                </div>
                <h3 className="mt-5 text-base font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-vx-mutedfg">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
