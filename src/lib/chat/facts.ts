import { sql } from "../db";
import { getSettings } from "../settings";

export type PlanFact = {
  id: number;
  name: string;
  sector: string;
  sectorName: string;
  amountType: "range" | "fixed";
  min: number;
  max: number;
  fixed: number;
  duration: number;
  dailyMin: number;
  dailyMax: number;
  payout: string;
  unlockLevel: number;
  tagline: string;
};

export type BotFact = {
  id: number;
  name: string;
  tagline: string;
  min: number;
  max: number;
  dailyMin: number;
  dailyMax: number;
  duration: number;
  unlockLevel: number;
};

export type EarnFact = {
  name: string;
  coin: string;
  rate: number;
  min: number;
  max: number;
  term: number;
  extra: string;
};

export type PublicFacts = {
  companyName: string;
  supportEmail: string;
  phone: string;
  address: string;
  registration: string;
  currency: string;
  depositMin: number;
  depositFeePct: number;
  withdrawMin: number;
  withdrawFeePct: number;
  transferMin: number;
  transferFeePct: number;
  tradeFeePct: number;
  tradeMinMargin: number;
  kycGateEnabled: boolean;
  recoveryEnabled: boolean;
  recoveryFeeType: "fixed" | "percentage";
  recoveryFeeAmount: number;
  recoveryFeePct: number;
  recoveryWallet: string;
  recoveryNetwork: string;
  recoveryInternalDays: number;
  recoveryExternalDays: number;
  ambassadorFee: number;
  ambassadorCommissionPct: number;
  plans: PlanFact[];
  bots: BotFact[];
  staking: EarnFact[];
  mining: EarnFact[];
  paymentMethods: { direction: string; name: string; network: string; min: number; feePct: number }[];
  referralLevels: { level: number; name: string; minReferrals: number; bonus: number }[];
};

const n = (v: unknown, f: number) => {
  const x = Number(v);
  return Number.isFinite(x) ? x : f;
};

const moneyFmt = (v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export function planRangeLabel(p: Pick<PlanFact, "amountType" | "min" | "max" | "fixed">): string {
  return p.amountType === "fixed" ? moneyFmt(p.fixed) : `${moneyFmt(p.min)} – ${moneyFmt(p.max)}`;
}

/** Load the public, customer-safe facts the AI is allowed to use. */
export async function getPublicFacts(): Promise<PublicFacts> {
  const s = await getSettings();
  let plans: PlanFact[] = [];
  let bots: BotFact[] = [];
  let staking: EarnFact[] = [];
  let mining: EarnFact[] = [];
  let paymentMethods: PublicFacts["paymentMethods"] = [];
  let referralLevels: PublicFacts["referralLevels"] = [];

  try {
    const [planRes, botRes, stakeRes, mineRes, pmRes, levelRes, sectorRes] = await Promise.all([
      sql<{
        id: number; feature_slug: string; name: string; tagline: string; amount_type: string;
        min_amount: string; max_amount: string; fixed_amount: string; duration: number;
        daily_min: string; daily_max: string; unlock_level: number; payout_frequency: string;
      }>(
        `SELECT id, feature_slug, name, tagline, amount_type, min_amount::text, max_amount::text, fixed_amount::text,
                duration, daily_min::text, daily_max::text, unlock_level, payout_frequency
         FROM plans WHERE status = TRUE ORDER BY feature_slug, unlock_level, id LIMIT 200`,
      ),
      sql<{ id: number; name: string; tagline: string; min: string; max: string; daily_min: string; daily_max: string; duration: number; unlock_level: number }>(
        `SELECT id, name, tagline, min::text, max::text, daily_min::text, daily_max::text, duration, unlock_level
         FROM bots WHERE status = TRUE ORDER BY min, id LIMIT 30`,
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ name: string; coin: string; apr: string; daily_rate: string; min_amount: string; max_amount: string; lock_days: number }>(
        "SELECT name, coin, apr::text, daily_rate::text, min_amount::text, max_amount::text, lock_days FROM staking_plans WHERE status = TRUE ORDER BY sort, id LIMIT 30",
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ name: string; coin: string; hashrate: string; daily_rate: string; min_amount: string; max_amount: string; duration_days: number }>(
        "SELECT name, coin, hashrate, daily_rate::text, min_amount::text, max_amount::text, duration_days FROM mining_plans WHERE status = TRUE ORDER BY sort, id LIMIT 30",
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ direction: string; name: string; network: string; min_amount: string; fee_pct: string }>(
        "SELECT direction, name, network, min_amount::text, fee_pct::text FROM payment_methods WHERE status = TRUE ORDER BY direction, sort, id LIMIT 40",
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ level: number; name: string; min_referrals: number; bonus_amount: string }>(
        "SELECT level, name, min_referrals, bonus_amount::text FROM referral_levels WHERE status = TRUE ORDER BY level LIMIT 10",
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ slug: string; name: string }>("SELECT slug, name FROM sector_settings ORDER BY slug").catch(() => ({ rows: [] as never[] })),
    ]);
    const sectorNames = new Map(sectorRes.rows.map((r) => [r.slug, r.name]));
    plans = planRes.rows.map((r) => ({
      id: r.id,
      name: r.name,
      sector: r.feature_slug,
      sectorName: sectorNames.get(r.feature_slug) || r.feature_slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      amountType: r.amount_type === "fixed" ? "fixed" : "range",
      min: n(r.min_amount, 0),
      max: n(r.max_amount, 0),
      fixed: n(r.fixed_amount, 0),
      duration: r.duration,
      dailyMin: n(r.daily_min, 0),
      dailyMax: n(r.daily_max, 0),
      payout: r.payout_frequency || "daily",
      unlockLevel: r.unlock_level || 0,
      tagline: r.tagline || "",
    }));
    bots = botRes.rows.map((r) => ({
      id: r.id,
      name: r.name,
      tagline: r.tagline || "",
      min: n(r.min, 0),
      max: n(r.max, 0),
      dailyMin: n(r.daily_min, 0),
      dailyMax: n(r.daily_max, 0),
      duration: r.duration,
      unlockLevel: r.unlock_level || 0,
    }));
    staking = stakeRes.rows.map((r) => ({
      name: r.name,
      coin: r.coin,
      rate: n(r.apr, 0),
      min: n(r.min_amount, 0),
      max: n(r.max_amount, 0),
      term: r.lock_days,
      extra: `APR ${r.apr}% · daily ${r.daily_rate}%`,
    }));
    mining = mineRes.rows.map((r) => ({
      name: r.name,
      coin: r.coin,
      rate: n(r.daily_rate, 0),
      min: n(r.min_amount, 0),
      max: n(r.max_amount, 0),
      term: r.duration_days,
      extra: r.hashrate || "",
    }));
    paymentMethods = pmRes.rows.map((r) => ({
      direction: r.direction,
      name: r.name,
      network: r.network,
      min: n(r.min_amount, 0),
      feePct: n(r.fee_pct, 0),
    }));
    referralLevels = levelRes.rows.map((r) => ({
      level: r.level,
      name: r.name,
      minReferrals: r.min_referrals,
      bonus: n(r.bonus_amount, 0),
    }));
  } catch {
    /* Facts are best-effort — the static knowledge base still answers. */
  }

  return {
    companyName: s.company_name || "Recoverly",
    supportEmail: s.company_email || s.support_email || "support@recoverly.live",
    phone: s.company_phone || "",
    address: s.company_address || "",
    registration: s.company_registration || "",
    currency: s.company_currency || "USD",
    depositMin: n(s.deposit_min, 10),
    depositFeePct: n(s.deposit_fee_pct, 1),
    withdrawMin: n(s.withdraw_min, 20),
    withdrawFeePct: n(s.withdraw_fee_pct, 1),
    transferMin: n(s.transfer_min, 10),
    transferFeePct: n(s.transfer_fee_pct, 1),
    tradeFeePct: n(s.trade_fee_pct, 0.05),
    tradeMinMargin: n(s.trade_min_margin, 10),
    kycGateEnabled: s.kyc_gate_enabled !== "false",
    recoveryEnabled: s.recovery_enabled !== "false",
    recoveryFeeType: s.recovery_fee_type === "percentage" ? "percentage" : "fixed",
    recoveryFeeAmount: n(s.recovery_fee_amount, 50),
    recoveryFeePct: n(s.recovery_fee_pct, 10),
    recoveryWallet: s.recovery_wallet || "",
    recoveryNetwork: s.recovery_wallet_network || "USDT TRC20",
    recoveryInternalDays: Math.max(1, Math.floor(n(s.recovery_internal_days, 3))),
    recoveryExternalDays: Math.max(1, Math.floor(n(s.recovery_external_days, 5))),
    ambassadorFee: n(s.ambassador_fee, 99),
    ambassadorCommissionPct: n(s.ambassador_commission_pct, 15),
    plans,
    bots,
    staking,
    mining,
    paymentMethods,
    referralLevels,
  };
}

export function recoveryFeeLabel(facts: PublicFacts): string {
  return facts.recoveryFeeType === "percentage" ? `${facts.recoveryFeePct}% of the lost amount` : moneyFmt(facts.recoveryFeeAmount);
}

export function fillFactPlaceholders(text: string, facts: PublicFacts): string {
  const map: Record<string, string> = {
    "{company}": facts.companyName,
    "{support_email}": facts.supportEmail,
    "{phone}": facts.phone || "our support team",
    "{address}": facts.address || "our registered office",
    "{license}": facts.registration || "available on our License page",
    "{deposit_min}": moneyFmt(facts.depositMin),
    "{deposit_fee}": String(facts.depositFeePct),
    "{withdraw_min}": moneyFmt(facts.withdrawMin),
    "{withdraw_fee}": String(facts.withdrawFeePct),
    "{transfer_min}": moneyFmt(facts.transferMin),
    "{transfer_fee}": String(facts.transferFeePct),
    "{trade_fee}": String(facts.tradeFeePct),
    "{trade_min_margin}": moneyFmt(facts.tradeMinMargin),
    "{recovery_fee}": recoveryFeeLabel(facts),
    "{recovery_wallet}": facts.recoveryWallet,
    "{recovery_network}": facts.recoveryNetwork,
    "{recovery_internal_days}": String(facts.recoveryInternalDays),
    "{recovery_external_days}": String(facts.recoveryExternalDays),
  };
  let out = text;
  for (const [key, value] of Object.entries(map)) out = out.split(key).join(value);
  return out;
}

export function summarizePlans(facts: PublicFacts): string {
  if (!facts.plans.length) return "";
  return facts.plans
    .slice(0, 30)
    .map(
      (p) =>
        `${p.name} (${p.sectorName}): ${planRangeLabel(p)}, ${p.duration}-day cycle, ${p.dailyMin}–${p.dailyMax}% daily, ${p.payout} payouts${p.unlockLevel ? `, unlocks level ${p.unlockLevel}` : ""}`,
    )
    .join("; ");
}

export function summarizeBots(facts: PublicFacts): string {
  return facts.bots
    .map((b) => `${b.name}: ${moneyFmt(b.min)}–${moneyFmt(b.max)}, ${b.dailyMin}–${b.dailyMax}% daily, ${b.duration}-day cycle${b.unlockLevel ? `, unlocks level ${b.unlockLevel}` : ""}`)
    .join("; ");
}

export function summarizeEarn(facts: PublicFacts): string {
  const stake = facts.staking.map((x) => `${x.name} (${x.coin}): ${x.extra}, ${x.term === 0 ? "flexible" : `${x.term}-day lock`}, ${moneyFmt(x.min)}–${moneyFmt(x.max)}`).join("; ");
  const mine = facts.mining.map((x) => `${x.name} (${x.coin}): ${x.rate}% daily, ${x.term}-day contract, ${x.extra}, ${moneyFmt(x.min)}–${moneyFmt(x.max)}`).join("; ");
  return [stake ? `Staking — ${stake}` : "", mine ? `Mining — ${mine}` : ""].filter(Boolean).join(". ");
}

export function summarizeMethods(facts: PublicFacts): string {
  const dep = facts.paymentMethods.filter((m) => m.direction === "deposit").map((m) => `${m.name}${m.network ? ` (${m.network})` : ""}`).join(", ");
  const wd = facts.paymentMethods.filter((m) => m.direction === "withdrawal").map((m) => `${m.name}${m.network ? ` (${m.network})` : ""}`).join(", ");
  return [dep ? `Deposit methods: ${dep}` : "", wd ? `Withdrawal methods: ${wd}` : ""].filter(Boolean).join(". ");
}
