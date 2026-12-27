import { Reveal } from "@/components/site/Reveal";
import { SectionHeading, gradientText } from "./SectionHeading";
import { AI_FEATURES, AI_STATS } from "./home-data";

export function AiSection() {
  return (
    <section id="xchain" className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
      <div aria-hidden className="home-glow right-[-10%] top-1/4 h-96 w-96 bg-vx-primary/10" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Intelligence layer"
          title={
            <>
              Meet <span className={gradientText}>Recoverly AI</span>
            </>
          }
          subtitle="Recoverly AI is our proprietary artificial intelligence system, designed to revolutionize how you trade and invest. Our advanced neural networks continuously analyze global markets, identify opportunities, and execute strategies with precision."
        />

        <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            {AI_FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 2) * 70}>
                <div className="home-card h-full rounded-2xl border border-vx-border bg-ink-850 p-5">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${f.color}`}>
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-white">{f.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-vx-mutedfg">{f.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120} className="relative">
            <div className="absolute -inset-8 rounded-full bg-vx-primary/20 blur-3xl" aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/xchain-ai.png"
              alt="Recoverly AI neural network"
              className="relative w-full rounded-3xl border border-vx-primary/20 object-cover shadow-[0_40px_120px_-30px_rgba(16,217,140,0.45)]"
            />
            <div className="home-float absolute -bottom-4 left-4 hidden items-center gap-3 rounded-xl border border-vx-border bg-ink-900/90 px-4 py-3 backdrop-blur sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-vx-primary opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-vx-primary" />
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-vx-mutedfg">Signal engine</p>
                <p className="font-mono text-xs font-bold text-white">94.2% win rate · live</p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="mt-14 grid grid-cols-2 gap-6 rounded-2xl border border-vx-border bg-gradient-to-r from-vx-primary/[0.12] via-ink-850 to-vx-accent/[0.12] p-7 sm:p-9 lg:grid-cols-4">
            {AI_STATS.map(([value, label], i) => (
              <div
                key={label}
                className={`text-center ${i > 0 ? "lg:border-l lg:border-white/[0.08]" : ""} ${
                  i % 2 === 1 ? "border-l border-white/[0.08] lg:border-l" : ""
                }`}
              >
                <p className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text font-mono text-2xl font-bold text-transparent sm:text-3xl">
                  {value}
                </p>
                <p className="mt-1.5 text-xs text-vx-mutedfg">{label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
