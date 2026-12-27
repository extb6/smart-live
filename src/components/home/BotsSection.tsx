import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "./SectionHeading";
import { BOT_POINTS } from "./home-data";

export function BotsSection({
  title,
  subtitle,
  loggedIn,
}: {
  title: string;
  subtitle: string;
  loggedIn: boolean;
}) {
  return (
    <section
      id="bots"
      className="relative overflow-hidden border-y border-white/[0.06] bg-gradient-to-b from-ink-900 to-ink-950 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div aria-hidden className="home-glow left-1/2 top-0 h-72 w-[36rem] -translate-x-1/2 bg-vx-accent/[0.07]" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading eyebrow="Automation" title={<>{title}</>} subtitle={subtitle} />

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {BOT_POINTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 80}>
              <div className="home-card group relative h-full overflow-hidden rounded-2xl border border-vx-border bg-ink-850 p-6">
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-4 top-3 font-mono text-4xl font-black text-white/[0.04] transition group-hover:text-vx-primary/10"
                >
                  0{i + 1}
                </span>
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${p.color}`}>
                  <p.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-vx-mutedfg">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-9 flex justify-center">
          <Link
            href={loggedIn ? "/app/bots" : "/register"}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-vx-accent/40 px-6 text-sm font-semibold text-vx-accent transition hover:bg-vx-accent/10"
          >
            {loggedIn ? "Open Recoverly Bots" : "Start with Recoverly Bots"} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
