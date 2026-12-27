import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import type { HomepageContent } from "@/lib/homepage";
import { featureName, planAmountLabel, payoutFrequencyLabel, type Plan } from "@/lib/plans";
import { SectionHeading } from "./SectionHeading";
import { PlanCard, type PlanCardData } from "./PlanCard";
import { FALLBACK_PLANS } from "./home-data";

export function PlansSection({
  content,
  plans,
  levelBySlug,
  loggedIn,
}: {
  content: HomepageContent;
  plans: Plan[];
  levelBySlug: Map<string, number>;
  loggedIn: boolean;
}) {
  const cards: PlanCardData[] =
    plans.length > 0
      ? plans.map((p, i) => ({
          id: String(p.id),
          sector: featureName(p.feature_slug),
          name: p.name,
          amount: planAmountLabel(p),
          daily: p.daily_min === p.daily_max ? `${p.daily_min}%` : `${p.daily_min}–${p.daily_max}%`,
          duration: `${p.duration} days`,
          payouts: payoutFrequencyLabel(p.payout_frequency),
          level: (levelBySlug.get(p.feature_slug) ?? 0) > 0 ? `Level ${levelBySlug.get(p.feature_slug)}` : "Open to all",
          href: loggedIn ? `/app/plans?plan=${p.id}` : "/register",
          featured: i === 1,
          badge: i === 1 ? "Most popular" : undefined,
        }))
      : FALLBACK_PLANS.map((p, i) => ({
          id: `fallback-${i}`,
          sector: p.sector,
          name: p.name,
          amount: p.range,
          daily: p.daily,
          duration: p.duration,
          payouts: p.payouts,
          level: p.level,
          href: loggedIn ? "/app/plans" : "/register",
          featured: i === 1,
          badge: i === 1 ? "Most popular" : undefined,
        }));

  return (
    <section id="plans" className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
      <div aria-hidden className="home-glow left-1/2 top-10 h-80 w-[40rem] -translate-x-1/2 bg-vx-primary/[0.08]" />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading eyebrow={content.plansEyebrow} title={content.plansTitle} subtitle={content.plansSubtitle} />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card, i) => (
            <Reveal key={card.id} delay={i * 70} className="h-full">
              <PlanCard plan={card} />
            </Reveal>
          ))}
        </div>

        <div className="mt-9 flex flex-col items-center gap-4">
          <Link
            href="/plans"
            className="inline-flex h-12 items-center gap-2 rounded-lg border border-vx-primary/45 bg-vx-primary/10 px-7 text-sm font-semibold text-white transition hover:bg-vx-primary/20"
          >
            Explore More Plans <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="max-w-2xl text-center text-xs leading-relaxed text-vx-mutedfg">{content.plansFootnote}</p>
        </div>
      </div>
    </section>
  );
}
