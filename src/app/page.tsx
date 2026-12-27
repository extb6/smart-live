import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { HeroSlides } from "@/components/site/HeroSlides";
import { Testimonials } from "@/components/site/Testimonials";
import { MarketTicker, type TickerQuote } from "@/components/site/MarketTicker";
import { SiteExtras } from "@/components/site/SiteExtras";
import { JsonLd } from "@/components/site/JsonLd";
import { SectionHeading, gradientText } from "@/components/home/SectionHeading";
import { IntroSection } from "@/components/home/IntroSection";
import { StepsSection } from "@/components/home/StepsSection";
import { AiSection } from "@/components/home/AiSection";
import { BotsSection } from "@/components/home/BotsSection";
import { FuturesSection } from "@/components/home/FuturesSection";
import { PlansSection } from "@/components/home/PlansSection";
import { CalculatorSection } from "@/components/home/CalculatorSection";
import { TradeSection } from "@/components/home/TradeSection";
import { SecuritySection } from "@/components/home/SecuritySection";
import { WhySection } from "@/components/home/WhySection";
import { ClosingCta } from "@/components/home/ClosingCta";
import { redirect } from "next/navigation";
import { getSessionUser, hasAdminAccount } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getPublicConfig, getNavSectors, parseHomepage } from "@/lib/site-config";
import { getRecommendedPlans, getSectorSettings, type Plan } from "@/lib/plans";
import { getActiveQuotes } from "@/lib/quotes";
import { pageMetadata, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Recoverly - All-in-One Financial Ecosystem",
  absoluteTitle: true,
  description:
    "Trade crypto futures, margin, forex, bonds and ETFs from one account. Institutional-grade execution, managed auto-trading plans and 24/7 support.",
  path: "/",
  keywords: ["Recoverly", "crypto futures", "forex trading platform", "auto trading plans", "daily yield"],
});

export default async function HomePage() {
  // First-run onboarding: a fresh install starts on the one-time admin setup page.
  if (!(await hasAdminAccount())) redirect("/admin/setup");

  const [user, settings, config, sectors, recommended, sectorRows, quotes] = await Promise.all([
    getSessionUser().catch(() => null),
    getSettings().catch(() => ({}) as Record<string, string>),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
    getRecommendedPlans(4).catch(() => [] as Plan[]),
    getSectorSettings().catch(() => []),
    getActiveQuotes().catch(() => []),
  ]);

  const content = parseHomepage(settings);
  const loggedIn = Boolean(user);
  const primaryHref = user ? "/app" : "/register";
  const levelBySlug = new Map(sectorRows.map((r) => [r.slug, r.min_level]));
  const videoUrl = content.videoUrl || config?.videoUrl || "";
  const ticker: TickerQuote[] = quotes.slice(0, 14).map((q) => ({
    symbol: q.symbol,
    price: q.price,
    changePct: q.changePct,
    decimals: q.decimals,
    category: q.category,
  }));

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <JsonLd
        data={[
          organizationJsonLd(config?.socials ?? [], config?.email || "support@recoverly.live"),
          websiteJsonLd(),
        ]}
      />
      <Navbar
        loggedIn={loggedIn}
        isAdmin={user?.role === "admin"}
        logo={config?.favicon || "/brand/recoverly-favicon.png"}
        companyName={config?.companyName || "Recoverly"}
        sectors={sectors}
      />

      <HeroSlides primaryHref={primaryHref} content={content} />
      {ticker.length > 0 && <MarketTicker initial={ticker} />}

      <IntroSection content={content} videoUrl={videoUrl} primaryHref={primaryHref} />
      <StepsSection />
      <AiSection />
      <BotsSection title={content.botsTitle} subtitle={content.botsSubtitle} loggedIn={loggedIn} />
      <FuturesSection primaryHref={primaryHref} />
      <PlansSection content={content} plans={recommended} levelBySlug={levelBySlug} loggedIn={loggedIn} />
      <CalculatorSection />
      <TradeSection />
      <SecuritySection />
      <WhySection title={content.whyTitle} subtitle={content.whySubtitle} items={content.whyChoose} />

      <section className="border-t border-white/[0.06] bg-gradient-to-b from-ink-900 to-ink-950 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Trader stories"
            title={
              <>
                Trusted by Traders <span className={gradientText}>Worldwide</span>
              </>
            }
            subtitle="Join thousands of satisfied investors who are earning consistent returns with Recoverly"
          />
          <div className="mt-12">
            <Testimonials />
          </div>
        </div>
      </section>

      <ClosingCta title={content.ctaTitle} body={content.ctaBody} button={content.ctaButton} href={primaryHref} />

      <SiteExtras />
      <Footer
        companyName={config?.companyName || "Recoverly"}
        logo={config?.favicon || "/brand/recoverly-favicon.png"}
        description={config?.description}
        socials={config?.socials}
        email={config?.email}
      />
    </div>
  );
}
