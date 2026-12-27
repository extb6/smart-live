import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading, gradientText } from "./SectionHeading";
import { BAR_HEIGHTS, FUTURES_POINTS } from "./home-data";

export function FuturesSection({ primaryHref }: { primaryHref: string }) {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.06] px-4 py-20 sm:px-6 sm:py-28">
      <div aria-hidden className="home-glow left-[-8%] bottom-0 h-80 w-80 bg-vx-primary/10" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Passive income engine"
          title={
            <>
              How Recoverly AI Combines <span className={gradientText}>Futures</span> for Passive Income
            </>
          }
          subtitle="Recoverly AI leverages advanced futures trading strategies to generate consistent passive income for our users. By combining long and short positions across multiple markets, our AI creates a balanced portfolio that profits regardless of market direction."
        />

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="space-y-3">
              {FUTURES_POINTS.map((p) => (
                <div
                  key={p.title}
                  className="home-card flex gap-4 rounded-xl border border-vx-border bg-ink-850/80 p-4"
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${p.color}`}>
                    <p.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{p.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-vx-mutedfg">{p.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href={primaryHref}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-6 text-sm font-semibold text-white shadow-[0_18px_50px_-18px_rgba(16,217,140,0.75)] transition hover:-translate-y-0.5 hover:opacity-95"
            >
              Start Trading Futures <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-2xl border border-vx-border bg-ink-850 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-white">Live Futures Performance</h3>
                <span className="rounded-full border border-vx-border bg-vx-bg px-2.5 py-1 text-[10px] text-vx-mutedfg">Last 24h</span>
              </div>

              <div className="relative mt-6 flex h-40 items-end gap-1.5 sm:gap-2">
                <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                  <span className="border-t border-dashed border-white/[0.06]" />
                  <span className="border-t border-dashed border-white/[0.06]" />
                  <span className="border-t border-dashed border-white/[0.06]" />
                  <span className="border-t border-white/[0.08]" />
                </div>
                {BAR_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className="home-bar relative flex-1 rounded-t-md bg-gradient-to-t from-vx-primary/40 to-vx-primary transition-colors hover:from-vx-accent/60 hover:to-vx-accent"
                    style={{ height: `${h}%`, animationDelay: `${i * 45}ms` } as CSSProperties}
                  />
                ))}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-5">
                <div>
                  <p className="text-[10px] text-vx-mutedfg">Total Profit</p>
                  <p className="mt-1 font-mono text-sm font-bold text-emerald-400 sm:text-base">+$847.5K</p>
                </div>
                <div>
                  <p className="text-[10px] text-vx-mutedfg">Win Rate</p>
                  <p className="mt-1 font-mono text-sm font-bold text-white sm:text-base">94.2%</p>
                </div>
                <div>
                  <p className="text-[10px] text-vx-mutedfg">Active Trades</p>
                  <p className="mt-1 font-mono text-sm font-bold text-white sm:text-base">1,247</p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-emerald-400">+12.5% Today</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-vx-accent/25 bg-vx-accent/10 px-2.5 py-1 text-[10px] font-semibold text-vx-accent">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-vx-accent" /> Auto-Trading Active
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
