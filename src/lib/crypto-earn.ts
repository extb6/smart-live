import { sql, withTransaction } from "./db";
import { getSettings } from "./settings";

const DAY_MS = 86_400_000;

export type StakingPlan = {
  id: number;
  slug: string;
  name: string;
  coin: string;
  apr: number;
  daily_rate: number;
  min_amount: number;
  max_amount: number;
  lock_days: number;
  sort: number;
};

export type MiningPlan = {
  id: number;
  slug: string;
  name: string;
  coin: string;
  hashrate: string;
  daily_rate: number;
  min_amount: number;
  max_amount: number;
  duration_days: number;
  sort: number;
};

export type EarnPosition = {
  id: number;
  plan_id: number;
  plan_name: string;
  coin: string;
  amount: number;
  rate: number;
  earned: number;
  last_accrued_at: string;
  started_at: string;
  ends_at: string;
  status: string;
};

export async function getStakingPlans(): Promise<StakingPlan[]> {
  const res = await sql<{
    id: number; slug: string; name: string; coin: string;
    apr: string; daily_rate: string; min_amount: string; max_amount: string;
    lock_days: number; sort: number;
  }>("SELECT * FROM staking_plans WHERE status = TRUE ORDER BY sort, id");
  return res.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    coin: r.coin,
    apr: Number(r.apr),
    daily_rate: Number(r.daily_rate),
    min_amount: Number(r.min_amount),
    max_amount: Number(r.max_amount),
    lock_days: r.lock_days,
    sort: r.sort,
  }));
}

export async function getMiningPlans(): Promise<MiningPlan[]> {
  const res = await sql<{
    id: number; slug: string; name: string; coin: string; hashrate: string;
    daily_rate: string; min_amount: string; max_amount: string;
    duration_days: number; sort: number;
  }>("SELECT * FROM mining_plans WHERE status = TRUE ORDER BY sort, id");
  return res.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    coin: r.coin,
    hashrate: r.hashrate,
    daily_rate: Number(r.daily_rate),
    min_amount: Number(r.min_amount),
    max_amount: Number(r.max_amount),
    duration_days: r.duration_days,
    sort: r.sort,
  }));
}

export async function getUserStaking(userId: number): Promise<EarnPosition[]> {
  const res = await sql<{
    id: number; plan_id: number; plan_name: string; coin: string;
    amount: string; daily_rate: string; earned: string;
    last_accrued_at: string; started_at: string; ends_at: string; status: string;
  }>(
    `SELECT p.id, p.plan_id, s.name AS plan_name, s.coin, p.amount::text, p.daily_rate::text,
            p.earned::text, p.last_accrued_at, p.started_at, p.ends_at, p.status
     FROM staking_positions p JOIN staking_plans s ON s.id = p.plan_id
     WHERE p.user_id = $1 ORDER BY (p.status = 'active') DESC, p.created_at DESC LIMIT 60`,
    [userId],
  );
  return res.rows.map((r) => ({
    id: r.id,
    plan_id: r.plan_id,
    plan_name: r.plan_name,
    coin: r.coin,
    amount: Number(r.amount),
    rate: Number(r.daily_rate),
    earned: Number(r.earned),
    last_accrued_at: r.last_accrued_at,
    started_at: r.started_at,
    ends_at: r.ends_at,
    status: r.status,
  }));
}

export async function getUserMining(userId: number): Promise<EarnPosition[]> {
  const res = await sql<{
    id: number; plan_id: number; plan_name: string; coin: string;
    amount: string; daily_rate: string; earned: string;
    last_accrued_at: string; started_at: string; ends_at: string; status: string;
  }>(
    `SELECT p.id, p.plan_id, m.name AS plan_name, m.coin, p.amount::text, p.daily_rate::text,
            p.earned::text, p.last_accrued_at, p.started_at, p.ends_at, p.status
     FROM mining_positions p JOIN mining_plans m ON m.id = p.plan_id
     WHERE p.user_id = $1 ORDER BY (p.status = 'active') DESC, p.created_at DESC LIMIT 60`,
    [userId],
  );
  return res.rows.map((r) => ({
    id: r.id,
    plan_id: r.plan_id,
    plan_name: r.plan_name,
    coin: r.coin,
    amount: Number(r.amount),
    rate: Number(r.daily_rate),
    earned: Number(r.earned),
    last_accrued_at: r.last_accrued_at,
    started_at: r.started_at,
    ends_at: r.ends_at,
    status: r.status,
  }));
}

type PositionRow = {
  id: number;
  user_id: number;
  amount: string;
  daily_rate: string;
  earned: string;
  last_accrued_at: string;
  ends_at: string;
  status: string;
  label: string;
};

async function accrueTable(
  table: "staking_positions" | "mining_positions",
  joinTable: "staking_plans" | "mining_plans",
  labelColumn: "name",
  now: number,
  userId?: number,
): Promise<void> {
  const res = await sql<PositionRow>(
    `SELECT p.id, p.user_id, p.amount::text, p.daily_rate::text, p.earned::text,
            p.last_accrued_at, p.ends_at, p.status, j.${labelColumn} AS label
     FROM ${table} p JOIN ${joinTable} j ON j.id = p.plan_id
     WHERE p.status = 'active' AND ($1::int IS NULL OR p.user_id = $1)`,
    [userId ?? null],
  );

  for (const row of res.rows) {
    const last = new Date(row.last_accrued_at).getTime();
    const ends = new Date(row.ends_at).getTime();
    const days = Math.floor((Math.min(now, ends) - last) / DAY_MS);
    if (days <= 0) continue;

    const noteRef: { value: { userId: number; amount: number; label: string; principal: number } | null } = { value: null };
    await withTransaction(async (client) => {
      const locked = await client.query<PositionRow>(
        `SELECT p.id, p.user_id, p.amount::text, p.daily_rate::text, p.earned::text,
                p.last_accrued_at, p.ends_at, p.status, j.${labelColumn} AS label
         FROM ${table} p JOIN ${joinTable} j ON j.id = p.plan_id
         WHERE p.id = $1 FOR UPDATE OF p`,
        [row.id],
      );
      const p = locked.rows[0];
      if (!p || p.status !== "active") return;
      const pLast = new Date(p.last_accrued_at).getTime();
      const pEnds = new Date(p.ends_at).getTime();
      const stepDays = Math.min(60, Math.floor((Math.min(now, pEnds) - pLast) / DAY_MS));
      if (stepDays <= 0) return;

      const amount = Number(p.amount);
      const earned = Math.round(amount * (Number(p.daily_rate) / 100) * stepDays * 100) / 100;
      const completed = now >= pEnds;
      const principal = completed ? amount : 0;
      const newLast = new Date(pLast + stepDays * DAY_MS);

      await client.query(
        `UPDATE ${table} SET earned = earned + $1, last_accrued_at = $2, status = $3 WHERE id = $4`,
        [earned.toFixed(2), newLast.toISOString(), completed ? "completed" : "active", p.id],
      );
      await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [
        (earned + principal).toFixed(2),
        p.user_id,
      ]);
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)`,
        [
          p.user_id,
          (earned + principal).toFixed(2),
          completed
            ? `${p.label} completed — ${earned.toFixed(2)} rewards + ${amount.toFixed(2)} principal`
            : `${p.label} daily reward (${stepDays} day${stepDays > 1 ? "s" : ""})`,
        ],
      );
      noteRef.value = { userId: p.user_id, amount: earned, label: p.label, principal };
    });
  }
}

/** Accrues daily rewards for active staking and mining positions (all users when userId is omitted). */
export async function accrueCryptoEarn(userId?: number): Promise<void> {
  const now = Date.now();
  await Promise.allSettled([
    accrueTable("staking_positions", "staking_plans", "name", now, userId),
    accrueTable("mining_positions", "mining_plans", "name", now, userId),
  ]);
}

/** Called by the cron route to accrue all active earning positions. */
export async function accrueAllCryptoEarn(): Promise<void> {
  const s = await getSettings();
  if (s.staking_enabled === "false" && s.mining_enabled === "false") return;
  await accrueCryptoEarn();
}
