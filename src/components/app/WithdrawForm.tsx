"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info, Send, Wallet } from "lucide-react";
import { createWithdrawalAction, type ActionState } from "@/app/actions/wallet";
import { SubmitButton } from "@/components/app/SubmitButton";
import { money } from "@/lib/format";
import type { UserMethodOption } from "./DepositForm";

export type WalletOption = {
  id: number;
  label: string;
  currency: string;
  network: string;
  address: string;
  is_default: boolean;
};

export function WithdrawForm({
  methods,
  globalFeePct,
  wallets = [],
}: {
  methods: UserMethodOption[];
  globalFeePct: number;
  wallets?: WalletOption[];
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(createWithdrawalAction, {});
  const [slug, setSlug] = useState(methods[0]?.slug ?? "");
  const [mode, setMode] = useState<"saved" | "paste">(wallets.length ? "saved" : "paste");
  const [walletId, setWalletId] = useState<number>(wallets.find((w) => w.is_default)?.id ?? wallets[0]?.id ?? 0);
  const selected = methods.find((m) => m.slug === slug) ?? methods[0];
  const selectedWallet = wallets.find((w) => w.id === walletId) ?? wallets[0];
  const min = selected?.min_amount ?? 20;
  const feePct = globalFeePct + (selected?.fee_pct ?? 0);

  if (methods.length === 0) {
    return (
      <p className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400">
        Withdrawal methods are currently unavailable. Please check back shortly.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="label">Withdrawal method</span>
        <select
          id="withdraw-method"
          name="method"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="input"
        >
          {methods.map((m) => (
            <option key={m.slug} value={m.slug} className="bg-ink-900">
              {m.name}
            </option>
          ))}
        </select>
      </label>

      {selected?.instructions && (
        <p className="flex items-start gap-1.5 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-400">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neon-amber" />
          {selected.instructions}
        </p>
      )}

      <div>
        <span className="label">Destination wallet</span>
        <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-black/25 p-1">
          <button
            type="button"
            onClick={() => setMode("saved")}
            disabled={wallets.length === 0}
            className={`rounded-lg px-3 py-2 text-[11px] font-semibold transition disabled:opacity-40 ${
              mode === "saved" ? "bg-brand/20 text-brand-bright" : "text-slate-400 hover:text-white"
            }`}
          >
            <Wallet className="mr-1 inline h-3.5 w-3.5" /> Saved wallet
          </button>
          <button
            type="button"
            onClick={() => setMode("paste")}
            className={`rounded-lg px-3 py-2 text-[11px] font-semibold transition ${
              mode === "paste" ? "bg-brand/20 text-brand-bright" : "text-slate-400 hover:text-white"
            }`}
          >
            Paste address
          </button>
        </div>

        {mode === "saved" && wallets.length > 0 ? (
          <div className="space-y-2">
            <input type="hidden" name="wallet_id" value={selectedWallet?.id ?? ""} />
            <select
              className="input"
              value={selectedWallet?.id ?? ""}
              onChange={(e) => setWalletId(Number(e.target.value))}
            >
              {wallets.map((w) => (
                <option key={w.id} value={w.id} className="bg-ink-900">
                  {w.label} · {w.currency} ({w.network}){w.is_default ? " ★" : ""}
                </option>
              ))}
            </select>
            {selectedWallet && (
              <p className="break-all rounded-lg border border-white/10 bg-black/30 px-3 py-2 font-mono text-[11px] text-slate-400">
                {selectedWallet.address}
              </p>
            )}
            <Link href="/app/wallets" className="inline-block text-[11px] font-semibold text-brand-bright hover:underline">
              + Add or manage saved wallets
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            <input
              id="withdraw-address"
              name="address"
              required
              className="input font-mono text-xs"
              placeholder={selected?.network ? `Paste your ${selected.network} receiving address` : "Enter your receiving details"}
            />
            {wallets.length > 0 && (
              <Link href="/app/wallets" className="inline-block text-[11px] font-semibold text-brand-bright hover:underline">
                Save this wallet for next time
              </Link>
            )}
          </div>
        )}
      </div>

      <label className="block">
        <span className="label">Amount (USD)</span>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">$</span>
          <input
            id="withdraw-amount"
            name="amount"
            type="number"
            min={min}
            max={selected?.max_amount}
            step="1"
            required
            className="input pl-8 font-mono"
            placeholder="100"
          />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          Min {money(min)} · Max {money(selected?.max_amount ?? 100000)} · {feePct}% processing fee
        </p>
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

      <SubmitButton className="btn-primary w-full" pendingText="Submitting...">
        <Send className="h-4 w-4" /> Request withdrawal
      </SubmitButton>
    </form>
  );
}
