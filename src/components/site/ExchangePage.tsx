import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { getSessionUser } from "@/lib/auth";
import { getPublicConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export type ExchangeFeature = {
  icon: LucideIcon;
  title: string;
  body: string;
};

export function exchangePageMetadata(title: string, description: string, path: string) {
  return pageMetadata({ title, description, path });
}

export async function ExchangePage({
  title,
  eyebrow,
  subtitle,
  description,
  path,
  heroStats,
  features,
  children,
  ctaLabel = "Start trading on Recoverly",
  ctaHref = "/register",
}: {
  title: string;
  eyebrow: string;
  subtitle: string;
  description: string;
  path: string;
  heroStats?: { value: string; label: string }[];
  features?: ExchangeFeature[];
  children?: React.ReactNode;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  const [user, config] = await Promise.all([
    getSessionUser().catch(() => null),
    getPublicConfig().catch(() => null),
  ]);
  return (
    <div className="min-h-screen bg-ink-950 text-slate-100">
      <Navbar
        loggedIn={Boolean(user)}
        isAdmin={user?.role === "admin"}
        logo={config?.favicon || "/brand/recoverly-favicon.png"}
        companyName={config?.companyName || "Recoverly"}
      />
      <main>
        <section className="relative overflow-hidden border-b border-white/[0.06]">
          <div className="hero-glow" />
          <div className="hero-grid" />
          <div className="container-x relative py-16 sm:py-24">
            <span className="eyebrow inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-brand-bright">
              <Sparkles className="h-3 w-3" /> {eyebrow}
            </span>
            <h1 className="section-title mt-5 max-w-4xl">{title}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">{subtitle}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href={ctaHref} className="btn-primary px-6 py-3">
                {ctaLabel} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/markets" className="btn-ghost px-6 py-3">Explore live markets</Link>
            </div>
            {heroStats && heroStats.length > 0 && (
              <div className="mt-12 grid gap-3 sm:grid-cols-3">
                {heroStats.map((s) => (
                  <div key={s.label} className="stat-tile relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <p className="font-mono text-2xl font-bold text-brand-bright sm:text-3xl">{s.value}</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-slate-500">{s.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="container-x py-14 sm:py-20">
          <p className="max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">{description}</p>
          {features && features.length > 0 && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <div key={f.title} className="neon-card p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand-bright">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h2 className="mt-4 text-base font-bold text-white">{f.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{f.body}</p>
                </div>
              ))}
            </div>
          )}
          {children}
        </section>

        <section className="container-x pb-16">
          <div className="balance-hero flex flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-bright">
                <ShieldCheck className="h-4 w-4" /> KYC-protected exchange
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Your next move starts here</h2>
              <p className="mt-2 max-w-xl text-sm text-white/75">
                Verify once to unlock futures, margin, forex, staking, cloud mining and instant withdrawals.
              </p>
            </div>
            <Link href={ctaHref} className="btn-primary shrink-0 px-6 py-3">
              {ctaLabel} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-brand" /> Segregated wallets</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-brand" /> Deposit proof verification</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-brand" /> 24/7 ticket & email support</span>
          </div>
        </section>
      </main>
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
