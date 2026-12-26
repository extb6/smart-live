import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { kycBlockMessage } from "@/lib/kyc";
import { TradeView } from "@/components/app/TradeView";

export const DESKS = [
  { slug: "futures", label: "Futures", category: "Futures", accent: "#34f0a8" },
  { slug: "margin", label: "Margin", category: "Crypto", accent: "#22d3ee" },
  { slug: "forex", label: "Forex", category: "Forex", accent: "#10d98c" },
  { slug: "bonds", label: "Bonds", category: "Bonds", accent: "#fbbf24" },
  { slug: "etf", label: "ETFs", category: "ETFs", accent: "#0ea5e9" },
] as const;

export async function DeskTerminal({
  slug,
  title,
  tagline,
  category,
  accent,
}: {
  slug: string;
  title: string;
  tagline: string;
  category: string;
  accent: string;
}) {
  const user = await requireUser();
  const kycMsg = await kycBlockMessage(user, "trading");
  return (
    <div className="space-y-5">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow" style={{ color: accent }}>Recoverly Pro Terminal</p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">{tagline}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {DESKS.map((d) => (
            <Link
              key={d.slug}
              href={`/app/trade/${d.slug}`}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                d.slug === slug
                  ? "border-brand/50 bg-brand/15 text-brand-bright"
                  : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
              }`}
            >
              {d.label}
            </Link>
          ))}
        </div>
      </div>

      {kycMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neon-amber/30 bg-neon-amber/[0.07] px-4 py-3 text-xs text-neon-amber">
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 shrink-0" /> {kycMsg}</span>
          <Link href="/app/settings?tab=kyc" className="font-semibold underline underline-offset-2">Verify identity</Link>
        </div>
      )}

      <TradeView initialCategory={category} />
    </div>
  );
}
