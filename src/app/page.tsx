import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Brain,
  CalendarClock,
  Check,
  CheckCircle2,
  Coins,
  FileText,
  Globe2,
  KeyRound,
  Layers,
  Lock,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { HeroSlides } from "@/components/site/HeroSlides";
import { ReturnCalculator } from "@/components/site/ReturnCalculator";
import { Testimonials } from "@/components/site/Testimonials";
import { TradingTerminal } from "@/components/site/TradingTerminal";
import { SiteExtras } from "@/components/site/SiteExtras";
import { JsonLd } from "@/components/site/JsonLd";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getPublicConfig, getNavSectors, parseHomepage } from "@/lib/site-config";
import { getRecommendedPlans, getSectorSettings, featureName, planAmountLabel, payoutFrequencyLabel, type Plan } from "@/lib/plans";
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

const AI_FEATURES: { icon: LucideIcon; title: string; body: string; color: string }[] = [
  {
    icon: Brain,
    title: "Neural Processing",
    body: "Advanced machine learning algorithms process millions of data points per second to identify market opportunities with precision.",
    color: "text-vx-primary bg-vx-primary/15",
  },
  {
    icon: Zap,
    title: "Lightning Execution",
    body: "Execute trades in microseconds. Recoverly AI keeps you ahead with instant order execution across all markets.",
    color: "text-vx-accent bg-vx-accent/15",
  },
  {
    icon: RefreshCw,
    title: "Adaptive Strategies",
    body: "Recoverly AI learns from every trade, continuously optimizing strategies to adapt to changing market conditions in real-time.",
    color: "text-sky-400 bg-sky-400/15",
  },
  {
    icon: BarChart3,
    title: "Market Analysis",
    body: "24/7 monitoring of global markets including stocks, forex, crypto, and futures with comprehensive technical and fundamental analysis.",
    color: "text-emerald-400 bg-emerald-400/15",
  },
  {
    icon: ShieldCheck,
    title: "Risk Management",
    body: "Intelligent risk assessment protects your capital with automated stop-losses, position sizing, and portfolio diversification.",
    color: "text-rose-400 bg-rose-400/15",
  },
  {
    icon: Coins,
    title: "Passive Income",
    body: "Let Recoverly AI work for you. Generate consistent passive income returns through automated intelligent trading.",
    color: "text-amber-400 bg-amber-400/15",
  },
];

const AI_STATS = [
  ["99.7%", "Uptime Reliability"],
  ["0.003s", "Avg. Execution Time"],
  ["$2.5B+", "AI-Managed Assets"],
  ["500K+", "Active Users"],
];

const FUTURES_POINTS: { icon: LucideIcon; title: string; body: string; color: string }[] = [
  {
    icon: TrendingUp,
    title: "Long Positions",
    body: "Recoverly AI identifies undervalued assets and opens long positions to profit from upward price movements.",
    color: "text-emerald-400 bg-emerald-400/15",
  },
  {
    icon: TrendingDown,
    title: "Short Positions",
    body: "During bearish conditions, Recoverly AI hedges your portfolio by opening short positions to capture downward moves.",
    color: "text-rose-400 bg-rose-400/15",
  },
  {
    icon: RefreshCw,
    title: "Automated Rebalancing",
    body: "The AI continuously rebalances positions to maintain optimal risk-reward ratios and maximize returns.",
    color: "text-vx-primary bg-vx-primary/15",
  },
  {
    icon: Coins,
    title: "Daily Returns",
    body: "Earn consistent daily returns deposited directly to your account, ranging from 2% to 10% based on your plan.",
    color: "text-vx-accent bg-vx-accent/15",
  },
];

const BOT_POINTS: { icon: LucideIcon; title: string; body: string; color: string }[] = [
  {
    icon: Bot,
    title: "Recoverly Bot strategy engine",
    body: "Each Recoverly Bot runs a managed strategy that adapts to volatility and executes automatically, 24/7.",
    color: "text-vx-primary bg-vx-primary/15",
  },
  {
    icon: CalendarClock,
    title: "Scheduled earnings",
    body: "Earnings accrue continuously and are credited to your available balance on the bot's payout schedule.",
    color: "text-emerald-400 bg-emerald-400/15",
  },
  {
    icon: ShieldCheck,
    title: "Capital returned at cycle end",
    body: "Your allocated capital is returned automatically when the cycle completes — no manual claim required.",
    color: "text-amber-400 bg-amber-400/15",
  },
];

const FALLBACK_PLANS = [
  { sector: "Bonds", name: "Bonds Starter", range: "$100.00 – $999.00", daily: "1.2–2.4%", duration: "30 days", payouts: "Daily payouts", level: "Open to all" },
  { sector: "Commodities", name: "Commodities Starter", range: "$100.00 – $999.00", daily: "1.2–2.4%", duration: "30 days", payouts: "Daily payouts", level: "Open to all" },
  { sector: "Crypto Assets", name: "Crypto Assets Starter", range: "$100.00 – $999.00", daily: "1.2–2.4%", duration: "30 days", payouts: "Daily payouts", level: "Open to all" },
  { sector: "ETFs", name: "ETFs Starter", range: "$100.00 – $999.00", daily: "1.2–2.4%", duration: "30 days", payouts: "Daily payouts", level: "Open to all" },
];

const PLAN_PERKS = ["Capital returned at cycle end", "Scheduled automatic payouts", "24/7 live support"];

const BAR_HEIGHTS = [38, 62, 48, 74, 56, 86, 64, 92, 70, 80, 58, 88, 72, 96];

const SECURITY_CHECKS = [
  "256-bit SSL / TLS Encryption",
  "KYC-gated trading & withdrawals",
  "Proof-backed deposit verification",
  "Signed HttpOnly JWT sessions",
  "Row-locked balance transactions",
  "GDPR-ready privacy controls",
];

const RESOURCES = [
  { icon: ShieldCheck, title: "Security Architecture", body: "How sessions, identity checks and transaction safeguards protect your account.", href: "/security" },
  { icon: FileText, title: "Transparent Fee Schedule", body: "Trading fees, deposit rules, withdrawal limits and transfer charges in one view.", href: "/fees" },
  { icon: KeyRound, title: "Help & Support Center", body: "Answers to common questions and direct support tickets from your dashboard.", href: "/help" },
];

const WHY_ICONS: LucideIcon[] = [Zap, ShieldCheck, BarChart3, Globe2, Lock, Layers];

function SectionHeading({ title, subtitle }: { title: React.ReactNode; subtitle?: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-[2.75rem] md:leading-tight">{title}</h2>
      {subtitle && <p className="mt-4 text-sm leading-relaxed text-vx-mutedfg sm:text-base">{subtitle}</p>}
    </div>
  );
}

const gradient = "bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text text-transparent";

export default async function HomePage() {
  const [user, settings, config, sectors, recommended, sectorRows] = await Promise.all([
    getSessionUser().catch(() => null),
    getSettings().catch(() => ({}) as Record<string, string>),
    getPublicConfig().catch(() => null),
    getNavSectors().catch(() => []),
    getRecommendedPlans(4).catch(() => [] as Plan[]),
    getSectorSettings().catch(() => []),
  ]);
  const content = parseHomepage(settings);
  const primaryHref = user ? "/app" : "/register";
  const levelBySlug = new Map(sectorRows.map((r) => [r.slug, r.min_level]));
  const featured = recommended;
  const videoUrl = content.videoUrl || config?.videoUrl || "";

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <JsonLd
        data={[
          organizationJsonLd(config?.socials ?? [], config?.email || "support@recoverly.live"),
          websiteJsonLd(),
        ]}
      />
      <Navbar
        loggedIn={Boolean(user)}
        isAdmin={user?.role === "admin"}
        logo={config?.favicon || "/brand/recoverly-favicon.png"}
        companyName={config?.companyName || "Recoverly"}
        sectors={sectors}
      />

      <HeroSlides primaryHref={primaryHref} content={content} />

      {/* Direct access + launch buttons + video */}
      <section className="border-y border-white/[0.06] bg-ink-950 px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mx-auto max-w-3xl text-base leading-relaxed text-vx-mutedfg sm:text-lg">{content.intro}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/app/trade"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-6 text-sm font-semibold text-white shadow-[0_18px_50px_-18px_rgba(16,217,140,0.75)] transition hover:opacity-90"
            >
              Launch Terminal - Futures <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/plans"
              className="inline-flex h-12 items-center gap-2 rounded-lg border border-vx-accent/40 px-6 text-sm font-semibold text-vx-accent transition hover:bg-vx-accent/10"
            >
              Explore Plans <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {videoUrl && (
            <Link
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Watch ${content.videoTitle}`}
              className="group relative mt-10 block overflow-hidden rounded-2xl border border-vx-border bg-black shadow-[0_40px_120px_-40px_rgba(16,217,140,0.35)]"
            >
              <div className="aspect-video">
                <img
                  src="/images/video-poster.jpg"
                  alt={content.videoTitle}
                  className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.02] group-hover:opacity-100"
                />
              </div>
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/50 via-transparent to-black/20">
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

      {/* Meet Recoverly AI */}
      <section id="xchain" className="overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                Meet <span className={gradient}>Recoverly AI</span>
              </>
            }
            subtitle="Recoverly AI is our proprietary artificial intelligence system, designed to revolutionize how you trade and invest. Our advanced neural networks continuously analyze global markets, identify opportunities, and execute strategies with precision."
          />

          <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="grid gap-4 sm:grid-cols-2">
              {AI_FEATURES.map((f) => (
                <div key={f.title} className="rounded-2xl border border-vx-border bg-ink-850 p-5 transition hover:border-vx-primary/40">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${f.color}`}>
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-white">{f.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-vx-mutedfg">{f.body}</p>
                </div>
              ))}
            </div>
            <div className="relative">
              <div className="absolute -inset-8 rounded-full bg-vx-primary/20 blur-3xl" aria-hidden />
              <img
                src="/images/xchain-ai.png"
                alt="Recoverly AI neural network"
                className="relative w-full rounded-3xl border border-vx-primary/20 object-cover shadow-[0_40px_120px_-30px_rgba(16,217,140,0.45)]"
              />
            </div>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-6 rounded-2xl border border-vx-border bg-gradient-to-r from-vx-primary/[0.12] via-ink-850 to-vx-accent/[0.12] p-7 sm:p-9 lg:grid-cols-4">
            {AI_STATS.map(([value, label]) => (
              <div key={label} className="text-center">
                <p className="bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text font-mono text-2xl font-bold text-transparent sm:text-3xl">
                  {value}
                </p>
                <p className="mt-1.5 text-xs text-vx-mutedfg">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recoverly Bots */}
      <section id="bots" className="border-y border-white/[0.06] bg-gradient-to-b from-ink-900 to-ink-950 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading title={<>{content.botsTitle}</>} subtitle={content.botsSubtitle} />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {BOT_POINTS.map((p) => (
              <div key={p.title} className="rounded-2xl border border-vx-border bg-ink-850 p-6 transition hover:border-vx-primary/40">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${p.color}`}>
                  <p.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-vx-mutedfg">{p.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <Link href={user ? "/app/bots" : "/register"} className="inline-flex h-11 items-center gap-2 rounded-lg border border-vx-accent/40 px-6 text-sm font-semibold text-vx-accent transition hover:bg-vx-accent/10">
              {user ? "Open Recoverly Bots" : "Start with Recoverly Bots"} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How Recoverly AI combines futures for passive income */}
      <section className="border-b border-white/[0.06] px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                How Recoverly AI Combines <span className={gradient}>Futures</span> for Passive Income
              </>
            }
            subtitle="Recoverly AI leverages advanced futures trading strategies to generate consistent passive income for our users. By combining long and short positions across multiple markets, our AI creates a balanced portfolio that profits regardless of market direction."
          />

          <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="space-y-3">
                {FUTURES_POINTS.map((p) => (
                  <div key={p.title} className="flex gap-4 rounded-xl border border-vx-border bg-ink-850/80 p-4">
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
                className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-6 text-sm font-semibold text-white shadow-[0_18px_50px_-18px_rgba(16,217,140,0.75)] transition hover:opacity-90"
              >
                Start Trading Futures <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-vx-border bg-ink-850 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-white">Live Futures Performance</h3>
                <span className="rounded-full border border-vx-border bg-vx-bg px-2.5 py-1 text-[10px] text-vx-mutedfg">Last 24h</span>
              </div>

              <div className="mt-6 flex h-40 items-end gap-1.5 sm:gap-2">
                {BAR_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-vx-primary/40 to-vx-primary transition-all hover:from-vx-accent/60 hover:to-vx-accent"
                    style={{ height: `${h}%` }}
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
                  <span className="h-1.5 w-1.5 rounded-full bg-vx-accent" /> Auto-Trading Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Auto trading plans */}
      <section id="plans" className="px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-vx-primary">{content.plansEyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-[2.75rem] md:leading-tight">
              {content.plansTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-vx-mutedfg sm:text-base">{content.plansSubtitle}</p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featured.length > 0
              ? featured.map((p, i) => {
                  const minLevel = levelBySlug.get(p.feature_slug) ?? 0;
                  const sectorName = featureName(p.feature_slug);
                  return (
                    <div
                      key={p.id}
                      className={`relative flex flex-col rounded-2xl border ${
                        i === 1 ? "border-vx-primary/60 shadow-[0_0_60px_-18px_rgba(16,217,140,0.55)]" : "border-vx-border"
                      } bg-gradient-to-b ${i === 1 ? "from-vx-primary/25 via-vx-primary/5" : "from-vx-primary/10 via-transparent"} to-ink-850 p-6`}
                    >
                      <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-vx-border bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-vx-mutedfg">
                        <Layers className="h-3 w-3 text-vx-primary" /> {sectorName}
                      </span>
                      <h3 className="mt-4 text-lg font-bold text-white">{p.name}</h3>
                      <p className="mt-1 font-mono text-sm text-vx-mutedfg">{planAmountLabel(p)}</p>

                      <div className="mt-5 rounded-xl border border-white/[0.06] bg-black/25 p-4 text-center">
                        <p className="text-[10px] uppercase tracking-widest text-vx-mutedfg">Daily Return</p>
                        <p className="mt-1 bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text font-mono text-3xl font-bold text-transparent">
                          {p.daily_min === p.daily_max ? `${p.daily_min}%` : `${p.daily_min}–${p.daily_max}%`}
                        </p>
                      </div>

                      <dl className="mt-4 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <dt className="text-vx-mutedfg">Duration</dt>
                          <dd className="font-semibold text-white">{p.duration} days</dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-vx-mutedfg">Payouts</dt>
                          <dd className="font-semibold text-white">{payoutFrequencyLabel(p.payout_frequency)}</dd>
                        </div>
                        <div className="flex items-center justify-between">
                          <dt className="text-vx-mutedfg">Required level</dt>
                          <dd className="font-semibold text-vx-accent">{minLevel > 0 ? `Level ${minLevel}` : "Open to all"}</dd>
                        </div>
                      </dl>

                      <ul className="mt-5 space-y-2 border-t border-white/[0.06] pt-4 text-xs text-slate-300">
                        {PLAN_PERKS.map((f) => (
                          <li key={f} className="flex items-center gap-2">
                            <Check className="h-3.5 w-3.5 shrink-0 text-vx-primary" /> {f}
                          </li>
                        ))}
                      </ul>

                      <Link
                        href={user ? `/app/plans?plan=${p.id}` : "/register"}
                        className={`mt-6 inline-flex h-10 items-center justify-center rounded-lg text-sm font-semibold transition ${
                          i === 1
                            ? "bg-gradient-to-r from-vx-primary to-vx-accent text-white hover:opacity-90"
                            : "border border-vx-border bg-white/[0.03] text-white hover:border-vx-primary/50"
                        }`}
                      >
                        Get Started
                      </Link>
                    </div>
                  );
                })
              : FALLBACK_PLANS.map((p, i) => (
                  <div
                    key={p.name}
                    className={`relative flex flex-col rounded-2xl border ${
                      i === 1 ? "border-vx-primary/60 shadow-[0_0_60px_-18px_rgba(16,217,140,0.55)]" : "border-vx-border"
                    } bg-gradient-to-b ${i === 1 ? "from-vx-primary/25 via-vx-primary/5" : "from-vx-primary/10 via-transparent"} to-ink-850 p-6`}
                  >
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-vx-border bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-vx-mutedfg">
                      <Layers className="h-3 w-3 text-vx-primary" /> {p.sector}
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-white">{p.name}</h3>
                    <p className="mt-1 font-mono text-sm text-vx-mutedfg">{p.range}</p>

                    <div className="mt-5 rounded-xl border border-white/[0.06] bg-black/25 p-4 text-center">
                      <p className="text-[10px] uppercase tracking-widest text-vx-mutedfg">Daily Return</p>
                      <p className="mt-1 bg-gradient-to-r from-vx-primary to-vx-accent bg-clip-text font-mono text-3xl font-bold text-transparent">
                        {p.daily}
                      </p>
                    </div>

                    <dl className="mt-4 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <dt className="text-vx-mutedfg">Duration</dt>
                        <dd className="font-semibold text-white">{p.duration}</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-vx-mutedfg">Payouts</dt>
                        <dd className="font-semibold text-white">{p.payouts}</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-vx-mutedfg">Required level</dt>
                        <dd className="font-semibold text-vx-accent">{p.level}</dd>
                      </div>
                    </dl>

                    <ul className="mt-5 space-y-2 border-t border-white/[0.06] pt-4 text-xs text-slate-300">
                      {PLAN_PERKS.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 shrink-0 text-vx-primary" /> {f}
                        </li>
                      ))}
                    </ul>

                    <Link
                      href={user ? "/app/plans" : "/register"}
                      className={`mt-6 inline-flex h-10 items-center justify-center rounded-lg text-sm font-semibold transition ${
                        i === 1
                          ? "bg-gradient-to-r from-vx-primary to-vx-accent text-white hover:opacity-90"
                          : "border border-vx-border bg-white/[0.03] text-white hover:border-vx-primary/50"
                      }`}
                    >
                      Get Started
                    </Link>
                  </div>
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

      {/* Calculator */}
      <section id="calculator" className="border-y border-white/[0.06] bg-gradient-to-b from-ink-900 to-ink-950 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                Calculate Your <span className={gradient}>Returns</span>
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

      {/* Trade futures & forex */}
      <section id="trade" className="px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                Trade <span className={gradient}>Futures &amp; Forex</span>
              </>
            }
            subtitle="Access global markets with our professional trading terminal. Trade crypto futures, forex pairs, and commodities with institutional-grade tools and execution."
          />
          <div className="mt-12">
            <TradingTerminal />
          </div>
        </div>
      </section>

      {/* Security & transparency */}
      <section id="regulated" className="border-y border-white/[0.06] bg-ink-900 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                Secure. Transparent.{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-vx-accent bg-clip-text text-transparent">Trusted.</span>
              </>
            }
            subtitle="Recoverly is built with layered account safeguards, verified onboarding and full visibility over every balance-changing operation."
          />

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {SECURITY_CHECKS.map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl border border-vx-border bg-ink-850 px-4 py-3.5 text-sm text-slate-200">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" /> {item}
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {RESOURCES.map((d) => (
              <div key={d.title} className="rounded-2xl border border-vx-border bg-ink-850 p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-vx-primary/15 text-vx-primary">
                  <d.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-white">{d.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-vx-mutedfg">{d.body}</p>
                <Link
                  href={d.href}
                  className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-vx-primary/40 px-3.5 text-xs font-semibold text-vx-primary transition hover:bg-vx-primary/10"
                >
                  <FileText className="h-3.5 w-3.5" /> View Details
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading title={content.whyTitle} subtitle={content.whySubtitle} />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {content.whyChoose.map((w, i) => {
              const Icon = WHY_ICONS[i % WHY_ICONS.length];
              return (
                <div key={`${w.title}-${i}`} className="rounded-2xl border border-vx-border bg-ink-850 p-6 transition hover:border-vx-primary/40">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-vx-primary/15 text-vx-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-white">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-vx-mutedfg">{w.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-white/[0.06] bg-gradient-to-b from-ink-900 to-ink-950 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            title={
              <>
                Trusted by Traders <span className={gradient}>Worldwide</span>
              </>
            }
            subtitle="Join thousands of satisfied investors who are earning consistent returns with Recoverly"
          />
          <div className="mt-12">
            <Testimonials />
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-4 pb-20 sm:px-6 sm:pb-24">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-vx-primary/25 bg-gradient-to-r from-vx-primary/20 via-ink-850 to-vx-accent/15 p-8 text-center sm:p-12">
          <Sparkles className="mx-auto h-7 w-7 text-vx-accent" />
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">{content.ctaTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-vx-mutedfg">{content.ctaBody}</p>
          <Link
            href={primaryHref}
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-gradient-to-r from-vx-primary to-vx-accent px-7 text-sm font-semibold text-white transition hover:opacity-90"
          >
            {content.ctaButton} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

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
