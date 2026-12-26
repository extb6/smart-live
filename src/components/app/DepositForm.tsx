"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, ImagePlus, Info, Loader2, Plus, UploadCloud } from "lucide-react";
import { createDepositAction, type ActionState } from "@/app/actions/wallet";
import { SubmitButton } from "@/components/app/SubmitButton";
import { CopyButton } from "@/components/app/CopyButton";
import { money } from "@/lib/format";

export type UserMethodOption = {
  slug: string;
  name: string;
  network: string;
  details: string;
  instructions: string;
  min_amount: number;
  max_amount: number;
  fee_pct: number;
  icon: string;
  qr?: string;
};

export function DepositForm({ methods }: { methods: UserMethodOption[] }) {
  const [state, formAction] = useActionState<ActionState, FormData>(createDepositAction, {});
  const [slug, setSlug] = useState(methods[0]?.slug ?? "");
  const [proofUrl, setProofUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const selected = methods.find((m) => m.slug === slug) ?? methods[0];
  const min = selected?.min_amount ?? 10;
  const feePct = selected?.fee_pct ?? 0;

  async function handleProofChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setProofUrl("");
    if (file.size > 4 * 1024 * 1024) {
      setUploadError("Proof image must be under 4 MB.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setProofUrl(data.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Could not upload payment proof.");
    } finally {
      setUploading(false);
    }
  }

  if (methods.length === 0) {
    return (
      <p className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400">
        Deposit methods are currently unavailable. Please check back shortly.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="proof_url" value={proofUrl} />
      <label className="block">
        <span className="label">Deposit method</span>
        <select
          id="deposit-method"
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

      {selected && (
        <div className="rounded-xl border border-brand/25 bg-brand/[0.06] p-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-bright">
            {selected.name} details
          </p>
          <div className="mt-2 flex items-start gap-2">
            <p className="min-w-0 flex-1 break-all rounded-lg border border-white/10 bg-black/40 px-3 py-2 font-mono text-[11px] text-slate-200">
              {selected.details}
            </p>
            <CopyButton value={selected.details} label="Copy" />
          </div>
          {selected.qr && (
            <div className="mt-3 flex flex-col items-center gap-2.5 rounded-xl border border-white/10 bg-black/30 p-3.5">
              <img
                src={selected.qr}
                alt={`QR code for ${selected.name} wallet address`}
                width={176}
                height={176}
                className="h-44 w-44 rounded-xl bg-white p-2"
              />
              <p className="text-center text-[11px] leading-relaxed text-slate-400">
                Scan this QR code with your wallet app to load the{" "}
                <span className="font-medium text-slate-200">{selected.name}</span> address automatically.
              </p>
            </div>
          )}
          {selected.instructions && (
            <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neon-amber" />
              {selected.instructions}
            </p>
          )}
        </div>
      )}

      <label className="block">
        <span className="label">Amount (USD)</span>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">$</span>
          <input
            id="deposit-amount"
            name="amount"
            type="number"
            min={min}
            max={selected?.max_amount}
            step="1"
            required
            className="input pl-8 font-mono"
            placeholder={String(Math.max(min, 100))}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          Min {money(min)} · Max {money(selected?.max_amount ?? 100000)}
          {feePct > 0 ? ` · ${feePct}% method fee` : ""}
        </p>
      </label>

      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
        <span className="label flex items-center gap-1.5">
          <UploadCloud className="h-3.5 w-3.5 text-brand-bright" /> Payment proof (required)
        </span>
        <p className="mb-2.5 text-[11px] leading-relaxed text-slate-500">
          Upload a screenshot or receipt of your transfer before submitting the deposit request.
        </p>
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand/40 bg-brand/[0.04] px-3 py-3 text-xs font-medium text-brand-bright transition hover:bg-brand/[0.09]">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {uploading ? "Uploading proof..." : proofUrl ? "Replace proof image" : "Choose proof image"}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleProofChange} className="hidden" />
        </label>
        {proofUrl && (
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-brand/25 bg-black/30 p-2">
            <img src={proofUrl} alt="Deposit proof preview" className="h-14 w-14 rounded-md object-cover" />
            <span className="flex items-center gap-1.5 text-[11px] text-brand-bright">
              <CheckCircle2 className="h-3.5 w-3.5" /> Proof attached and ready
            </span>
          </div>
        )}
        {uploadError && <p className="mt-2 text-[11px] text-neon-red">{uploadError}</p>}
      </div>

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

      <SubmitButton className="btn-primary w-full" pendingText="Creating deposit..." disabled={!proofUrl || uploading}>
        <Plus className="h-4 w-4" /> Submit deposit with proof
      </SubmitButton>
    </form>
  );
}
