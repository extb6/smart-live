"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Plus, Star, Trash2, Wallet } from "lucide-react";
import { deleteWalletAction, saveWalletAction, setDefaultWalletAction, type WalletState, type SavedWallet } from "@/app/actions/wallets";
import { SubmitButton } from "@/components/app/SubmitButton";

const NETWORKS = ["USDT · TRC20", "USDT · ERC20", "USDT · BEP20", "BTC · Bitcoin", "ETH · ERC20", "SOL · Solana", "USDC · ERC20"];

export function WalletManager({ wallets }: { wallets: SavedWallet[] }) {
  const [state, formAction] = useActionState<WalletState, FormData>(saveWalletAction, {});

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]">
      <form action={formAction} className="neon-card space-y-4 p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <Plus className="h-4 w-4 text-brand-bright" /> Add withdrawal wallet
        </h2>
        <label className="block">
          <span className="label">Wallet label</span>
          <input name="label" required maxLength={60} className="input" placeholder="My Ledger USDT" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="label">Asset</span>
            <select name="currency" className="input" defaultValue="USDT">
              {["USDT", "BTC", "ETH", "USDC", "SOL", "LTC", "DOGE"].map((c) => (
                <option key={c} value={c} className="bg-ink-900">{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="label">Network</span>
            <select name="network" className="input" defaultValue="TRC20">
              {["TRC20", "ERC20", "BEP20", "Bitcoin", "Solana", "Polygon"].map((n) => (
                <option key={n} value={n} className="bg-ink-900">{n}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="label">Receiving wallet address</span>
          <input name="address" required className="input font-mono text-xs" placeholder="Paste your wallet address" />
          <p className="mt-1.5 text-[11px] text-slate-500">Double-check the network before saving. Transfers on the wrong network cannot be recovered.</p>
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-300">
          <input type="checkbox" name="is_default" className="h-4 w-4 accent-brand" /> Set as preferred withdrawal wallet
        </label>
        {state.error && (
          <p className="flex items-start gap-2 rounded-lg border border-neon-red/30 bg-neon-red/10 px-3 py-2 text-xs text-neon-red">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.error}
          </p>
        )}
        {state.success && (
          <p className="flex items-start gap-2 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-3 py-2 text-xs text-neon-lime">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.success}
          </p>
        )}
        <SubmitButton className="btn-primary w-full" pendingText="Saving wallet...">
          <Wallet className="h-4 w-4" /> Save wallet
        </SubmitButton>
        <p className="text-[11px] text-slate-500">Supported pairs: {NETWORKS.slice(0, 4).join(" · ")} and more.</p>
      </form>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-white">Saved wallets ({wallets.length})</h2>
        {wallets.length === 0 ? (
          <div className="neon-card py-12 text-center">
            <Wallet className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm text-slate-400">No saved wallets yet. Add one to withdraw in a single click.</p>
          </div>
        ) : (
          wallets.map((w) => (
            <div key={w.id} className={`rounded-2xl border p-4 ${w.is_default ? "border-brand/40 bg-brand/[0.06]" : "border-white/10 bg-black/25"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-white">
                    {w.label}
                    {w.is_default && <span className="badge border-brand/30 bg-brand/15 text-brand-bright"><Star className="h-3 w-3" /> Preferred</span>}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{w.currency} · {w.network}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!w.is_default && (
                    <form action={setDefaultWalletAction}>
                      <input type="hidden" name="id" value={w.id} />
                      <button type="submit" className="text-[11px] font-semibold text-brand-bright hover:underline">Make preferred</button>
                    </form>
                  )}
                  <form action={deleteWalletAction}>
                    <input type="hidden" name="id" value={w.id} />
                    <button type="submit" aria-label="Delete wallet" className="rounded-lg border border-white/10 p-2 text-slate-400 hover:border-neon-red/40 hover:text-neon-red">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              </div>
              <p className="mt-3 break-all rounded-lg border border-white/5 bg-black/30 px-3 py-2 font-mono text-[11px] text-slate-300">{w.address}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
