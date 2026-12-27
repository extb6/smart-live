import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import type { HomepageContent } from "@/lib/homepage";
import { INTRO_TRUST } from "./home-data";

export function IntroSection({
  content,
  videoUrl,
  primaryHref,
}: {
  content: HomepageContent;
  videoUrl: string;
  primaryHref: string;
}) {
  return (
    <section className="relative overflow-hidden border-y border-white/[0.06] bg-ink-950 px-4 py-16 sm:px-6 sm:py-20">
      <div aria-hidden className="home-glow -left-32 top-0 h-72 w-72 bg-vx-primary/10" />
      <div className="relative mx-auto max-w-5xl text-center">
        <p className="mx-auto max-w-3xl text-base leading-relaxed text-vx-mutedfg sm:text-lg">{content.intro}</p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/app/trade"
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-6 text-sm font-semibold text-white shadow-[0_18px_50px_-18px_rgba(16,217,140,0.75)] transition hover:-translate-y-0.5 hover:opacity-95"
          >
            Launch Terminal - Futures <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/plans"
            className="inline-flex h-12 items-center gap-2 rounded-lg border border-vx-accent/40 px-6 text-sm font-semibold text-vx-accent transition hover:-translate-y-0.5 hover:bg-vx-accent/10"
          >
            Explore Plans <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
          {INTRO_TRUST.map((t) => (
            <li key={t.label} className="inline-flex items-center gap-2 text-xs font-medium text-slate-300">
              <t.icon className="h-4 w-4 text-vx-primary" /> {t.label}
            </li>
          ))}
        </ul>

        {videoUrl && (
          <Link
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Watch ${content.videoTitle}`}
            className="group relative mt-10 block overflow-hidden rounded-2xl border border-vx-border bg-black shadow-[0_40px_120px_-40px_rgba(16,217,140,0.35)] transition hover:border-vx-primary/40"
          >
            <div className="aspect-video">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/video-poster.jpg"
                alt={content.videoTitle}
                className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.02] group-hover:opacity-100"
              />
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/55 via-transparent to-black/20">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-vx-primary to-vx-accent text-white shadow-[0_16px_50px_-10px_rgba(16,217,140,0.85)] transition group-hover:scale-110">
                <Play className="ml-1 h-7 w-7 fill-current" />
              </span>
            </div>
            <span className="absolute bottom-4 left-4 rounded-md bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
              {content.videoTitle}
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}
