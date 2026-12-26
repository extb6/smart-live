import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Coins,
  Cpu,
  Layers,
  Lock,
  PieChart,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MarketTicker } from "@/components/site/MarketTicker";
import { JsonLd } from "@/components/site/JsonLd";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { getPublicConfig, parseHomepage } from "@/lib/site-config";
import { getQuotes } from "@/lib/market";
import { pageMetadata, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Recoverly - Crypto Trading Exchange & Daily Yield Platform",
  absoluteTitle: true,
  description:
    "Trade crypto futures, margin, forex, bonds and ETFs. Grow daily percentage income with cloud mining, staking pools and automated strategies on Recoverly.",
  path: "/",
  keywords: ["crypto exchange", "crypto futures", "cloud mining", "crypto staking", "daily income", "margin trading"],
});

const DESKS: { icon: LucideIcon; title: string; body: string; href: string; accent: string }[] = [
  { icon: TrendingUp, title: "Futures Desk", body: "Leveraged contracts on crypto, indices, energy and metals with live P&L and risk controls.", href: "/app/trade/futures", accent: "text-brand-bright" },
  { icon: Layers, title: "Margin Desk", body: "Go long or short on BTC, ETH and top assets with isolated margin and liquidation previews.", href: "/app/trade/margin", accent: "text-neon-cyan" },
  { icon: BarChart3, title: "Forex Desk", body: "Major and minor currency pairs with pip-level pricing, leverage and instant settlement.", href: "/app/trade/forex", accent: "text-brand" },
  { icon: Lock, title: "Bonds Desk", body: "Government and corporate fixed-income instruments with defined terms and clear pricing.", href: "/app/trade/bonds", accent: "text-neon-amber" },
  { icon: PieChart, title: "ETF Desk", body: "Index and thematic ETFs from one professional ticket with live market depth.", href: "/app/trade/etf", accent: "text-neon-violet" },
  { icon: Coins, title: "Auto Yield Plans", body: "Managed allocations with daily, weekly or monthly percentage payouts and capital return.", href: "/plans", accent: "text-brand-bright" },
];

const EARN = [
  {
    icon: PiggyBank,
    tag: "Staking",
    title: "Stake assets. Collect daily rewards.",
    body: "Flexible and fixed-term pools across USDT, BTC, ETH and SOL. Rewards accrue every 24 hours and credit to your withdrawable balance.",
    href: "/staking",
    stat: "Up to 21% APR",
  },
  {
    icon: Cpu,
    tag: "Cloud Mining",
    title: "Hashrate without the hardware.",
    body: "Deploy hashrate to managed BTC, LTC and DOGE clusters with transparent daily percentage mining income and no maintenance.",
    href: "/mining",
    stat: "Up to 1.4% / day",
  },
  {
    icon: Zap,
    tag: "Daily Income",
    title: "Multiple streams, one dashboard.",
    body: "Combine trading, staking, mining and automated bots to build a steady daily percentage income stream with full visibility.",
    href: "/earn",
    stat: "24/7 accrual",
  },
];

const TRUST = [
  { icon: ShieldCheck, title: "KYC before trading & withdrawals", body: "Verify your identity once to unlock every desk, staking pool, mining rig and payout." },
  { icon: CheckCircle2, title: "Deposit proof verification", body: "Upload your transfer receipt before submitting a deposit so every credit is traceable." },
  { icon: Wallet, title: "Saved withdrawal wallets", body: "Store preferred addresses by asset and network, or paste any address on demand." },
  { icon: Sparkles, title: "Admin-configured live chat", body: "Real-time support directly on the exchange and inside your dashboard." },
];

export default async function HomePage() {
  const [user, config, settings] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
    getSettings().catch(() => ({}) as Record<string, string>),
  ]);
  const home = parseHomepage(settings);
  const quotes = getQuotes().slice(0, 14).map((q) => ({
    symbol: q.symbol,
    price: q.price,
    changePct: q.changePct,
    decimals: q.decimals,
    category: q.category,
  }));
  const name = config?.companyName || "Recoverly";

  return (
    <div className="min-h-screen bg-ink-950 text-slate-100">
      <JsonLd data={[organizationJsonLd(config?.socials, config?.email), websiteJsonLd()]} />
      <Navbar
        loggedIn={Boolean(user)}
        isAdmin={user?.role === "admin"}
        logo={config?.favicon || "/brand/recoverly-favicon.png"}
        companyName={name}
      />

      <MarketTicker initial={quotes} />

      <section className="relative overflow-hidden">
        <div className="hero-glow" />
        <div className="hero-grid" />
        <div className="container-x relative grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <span className="eyebrow inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-brand-bright">
              <Sparkles className="h-3 w-3" /> {home.heroKicker || "The next generation crypto exchange"}
            </span>
            <h1 className="section-title mt-6">
              {home.heroHeading || "Trade sharper. Earn daily."}{" "}
              <span className="text-brand-gradient">Recoverly</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              {home.heroSubtitle ||
                "One premium platform for futures, margin, forex, bonds and ETFs — plus cloud mining and staking pools engineered for a consistent daily percentage income stream."}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={user ? "/app" : "/register"} className="btn-primary px-6 py-3">
                {user ? "Open dashboard" : "Create free account"} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/markets" className="btn-ghost px-6 py-3">Explore markets</Link>
            </div>
            <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
              {[
                ["6", "Pro trading desks"],
                ["24/7", "Daily yield engine"],
                ["KYC", "Verified security"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="font-mono text-xl font-bold text-brand-bright sm:text-2xl">{v}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest text-slate-500">{l}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="balance-hero p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">Recoverly Earn</p>
                  <p className="mt-1 text-sm font-medium text-white">Daily portfolio projection</p>
                </div>
                <span className="badge border-white/20 bg-white/10 text-white">LIVE</span>
              </div>
              <p className="mt-6 font-mono text-4xl font-bold text-white sm:text-5xl">$1,250.00</p>
              <p className="mt-1 text-xs text-white/75">Projected monthly income on a $10,000 allocation</p>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {[
                  ["Staking", "0.05%/day"],
                  ["Mining", "1.15%/day"],
                  ["Auto Plans", "2.4%/day"],
                ].map(([a, b]) => (
                  <div key={a} className="balance-action">
                    <span className="text-[10px] uppercase tracking-wider text-white/75">{a}</span>
                    <span className="font-mono text-xs font-bold text-white">{b}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-xs text-white/85">
                <span>Verified KYC unlocks all desks</span>
                <ArrowUpRight className="h-4 w-4 text-brand-bright" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-white/[0.015] py-14 sm:py-20">
        <div className="container-x">
          <p className="eyebrow">Professional terminals</p>
          <h2 className="section-title mt-2">Six ways to trade. One account.</h2>
          <p className="mt-3 max-w-2xl text-sm text-slate-400">
            Every desk is fully wired to live charts, order previews, real-time P&L and position management.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DESKS.map((d) => (
              <Link key={d.title} href={d.href} className="neon-card group p-6">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] ${d.accent}`}>
                  <d.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 flex items-center gap-2 text-base font-bold text-white">
                  {d.title} <ArrowRight className="h-4 w-4 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{d.body}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 sm:py-24">
        <p className="eyebrow">Daily percentage income</p>
        <h2 className="section-title mt-2">Put every asset to work</h2>
        <p className="mt-3 max-w-2xl text-sm text-slate-400">
          Staking pools, cloud mining contracts and automated strategies credit rewards on a daily schedule.
        </p>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {EARN.map((e) => (
            <div key={e.tag} className="neon-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="badge border-brand/25 bg-brand/10 text-brand-bright">{e.tag}</span>
                  <span className="font-mono text-xs font-semibold text-brand-bright">{e.stat}</span>
                </div>
                <span className="mt-4 flex h-11 w-11 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand-bright">
                  <e.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">{e.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{e.body}</p>
              </div>
              <Link href={e.href} className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-bright hover:underline">
                Explore {e.tag.toLowerCase()} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-white/[0.015] py-14 sm:py-20">
        <div className="container-x">
          <p className="eyebrow">Built for trust</p>
          <h2 className="section-title mt-2">Security at every step</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map((t) => (
              <div key={t.title} className="rounded-2xl border border-white/10 bg-black/25 p-5">
                <t.icon className="h-5 w-5 text-brand-bright" />
                <h3 className="mt-3 text-sm font-bold text-white">{t.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 sm:py-24">
        <div className="balance-hero flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">recoverly.live</p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Ready to trade and earn daily?</h2>
            <p className="mt-2 max-w-xl text-sm text-white/75">
              Create your account, upload deposit proof, verify KYC and unlock every desk, mining rig and staking pool.
            </p>
          </div>
          <Link href={user ? "/app" : "/register"} className="btn-primary shrink-0 px-7 py-3.5">
            {user ? "Go to dashboard" : "Get started"} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer
        companyName={name}
        logo={config?.favicon || "/brand/recoverly-favicon.png"}
        description={config?.description}
        socials={config?.socials}
        email={config?.email}
      />
    </div>
  );
}
