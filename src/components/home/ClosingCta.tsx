import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";

export function ClosingCta({
  title,
  body,
  button,
  href,
}: {
  title: string;
  body: string;
  button: string;
  href: string;
}) {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-24">
      <Reveal className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl border border-vx-primary/25 bg-gradient-to-r from-vx-primary/20 via-ink-850 to-vx-accent/15 p-8 text-center sm:p-12">
          <div aria-hidden className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-vx-primary/20 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-vx-accent/20 blur-3xl" />
          <div className="relative">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-vx-primary/30 bg-vx-primary/15 text-vx-accent">
              <Sparkles className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-vx-mutedfg">{body}</p>
            <Link
              href={href}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-7 text-sm font-semibold text-white shadow-[0_18px_50px_-18px_rgba(16,217,140,0.75)] transition hover:-translate-y-0.5 hover:opacity-95"
            >
              {button} <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-4 text-[11px] text-vx-mutedfg">No setup fees · Transparent pricing · 24/7 support</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
