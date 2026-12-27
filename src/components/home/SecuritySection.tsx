import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "./SectionHeading";
import { RESOURCES, SECURITY_CHECKS } from "./home-data";

export function SecuritySection() {
  return (
    <section id="regulated" className="relative overflow-hidden border-y border-white/[0.06] bg-ink-900 px-4 py-20 sm:px-6 sm:py-28">
      <div aria-hidden className="home-glow left-1/2 top-0 h-72 w-[36rem] -translate-x-1/2 bg-vx-primary/[0.07]" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Security & transparency"
          title={
            <>
              Secure. Transparent.{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-vx-accent bg-clip-text text-transparent">Trusted.</span>
            </>
          }
          subtitle="Recoverly is built with layered account safeguards, verified onboarding and full visibility over every balance-changing operation."
        />

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {SECURITY_CHECKS.map((item, i) => (
            <Reveal key={item} delay={(i % 2) * 60}>
              <div className="home-card flex items-center gap-3 rounded-xl border border-vx-border bg-ink-850 px-4 py-3.5 text-sm text-slate-200">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" /> {item}
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {RESOURCES.map((d, i) => (
            <Reveal key={d.title} delay={i * 80}>
              <div className="home-card flex h-full flex-col rounded-2xl border border-vx-border bg-ink-850 p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-vx-primary/15 text-vx-primary">
                  <d.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-white">{d.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-vx-mutedfg">{d.body}</p>
                <Link
                  href={d.href}
                  className="mt-5 inline-flex h-9 w-fit items-center gap-2 rounded-lg border border-vx-primary/40 px-3.5 text-xs font-semibold text-vx-primary transition hover:bg-vx-primary/10"
                >
                  View Details <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
