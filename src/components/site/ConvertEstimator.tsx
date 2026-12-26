"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp } from "lucide-react";

const ASSETS: Record<string, number> = {
  USDT: 1,
  BTC: 96420,
  ETH: 3420,
  SOL: 196,
  USDC: 1,
  LTC: 112,
  DOGE: 0.34,
};

export function ConvertEstimator() {
  const [from, setFrom] = useState("BTC");
  const [to, setTo] = useState("USDT");
  const [qty, setQty] = useState(0.1);
  const out = useMemo(() => {
    const usd = (Number(qty) || 0) * (ASSETS[from] ?? 1);
    return usd / (ASSETS[to] ?? 1);
  }, [from, to, qty]);
  return (
    <div className="neon-card mx-auto max-w-xl p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Instant convert estimator</h2>
        <span className="badge border-brand/25 bg-brand/10 text-brand-bright">0.10% spread</span>
      </div>
      <div className="mt-5 space-y-3">
        <div className="rounded-xl border border-white/10 bg-black/25 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="label mb-0">From</span>
            <select value={from} onChange={(e) => setFrom(e.target.value)} className="input w-32 py-1.5 font-mono text-xs">
              {Object.keys(ASSETS).map((a) => <option key={a} value={a} className="bg-ink-900">{a}</option>)}
            </select>
          </div>
          <input type="number" step="any" min={0} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="mt-2 w-full bg-transparent font-mono text-2xl font-bold text-white outline-none" />
        </div>
        <div className="flex justify-center"><ArrowDownUp className="h-4 w-4 text-brand-bright" /></div>
        <div className="rounded-xl border border-white/10 bg-black/25 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="label mb-0">To (estimated)</span>
            <select value={to} onChange={(e) => setTo(e.target.value)} className="input w-32 py-1.5 font-mono text-xs">
              {Object.keys(ASSETS).map((a) => <option key={a} value={a} className="bg-ink-900">{a}</option>)}
            </select>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-brand-bright">{out.toLocaleString("en-US", { maximumFractionDigits: 6 })}</p>
        </div>
        <p className="text-[11px] text-slate-500">Indicative rates for planning. Live execution rates are shown in the trading desk.</p>
      </div>
    </div>
  );
}
