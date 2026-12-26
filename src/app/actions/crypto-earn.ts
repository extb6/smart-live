"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getControls } from "@/lib/controls";
import { kycBlockMessage } from "@/lib/kyc";
import { notifyUser } from "@/lib/notify";
import { money } from "@/lib/format";

export type ActionState = { error?: string; success?: string };

type PlanRow = {
  id: number;
  name: string;
  coin: string;
  apr: string | null;
  daily_rate: string;
  min_amount: string;
  max_amount: string;
  lock_days: number | null;
  duration_days: number | null;
};

export async function activateStakingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const controls = await getControls();
  const settings = await getSettings();
  if (settings.staking_enabled === "false") return { error: "Staking is temporarily unavailable." };
  const msg = await kycBlockMessage(user, "staking");
  if (msg) return { error: msg };
  const planId = Number(formData.get("plan_id"));
  const amount = Number(formData.get("amount"));
  if (!Number.isFinite(planId) || !Number.isFinite(amount)) return { error: "Select a pool and enter a valid amount." };
  const planRes = await sql<PlanRow>("SELECT * FROM staking_plans WHERE id = $1 AND status = TRUE", [planId]);
  const plan = planRes.rows[0];
  if (!plan) return { error: "Staking pool not found." };
  const min = Number(plan.min_amount);
  const max = Number(plan.max_amount);
  if (amount < min || amount > max) return { error: `Amount must be between ${money(min)} and ${money(max)}.` };

  try {
    await withTransaction(async (client) => {
      const u = await client.query<{ balance: string }>("SELECT balance FROM users WHERE id = $1 FOR UPDATE", [user.id]);
      if (Number(u.rows[0].balance) < amount) throw new Error("Insufficient available balance.");
      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [amount.toFixed(2), user.id]);
      await client.query(
        `INSERT INTO staking_positions (user_id, plan_id, amount, apr, daily_rate, ends_at)
         VALUES ($1,$2,$3,$4,$5, NOW() + ($6 || ' days')::interval)`,
        [user.id, plan.id, amount.toFixed(2), plan.apr ?? "0", plan.daily_rate, String(plan.lock_days ?? 0)],
      );
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'debit',$2,$3)`,
        [user.id, amount.toFixed(2), `Staked in ${plan.name}`],
      );
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not activate staking." };
  }
  await notifyUser(user.id, {
    kind: "earn",
    title: `Staking activated — ${plan.name}`,
    body: `${money(amount)} is now earning ${plan.apr}% APR with daily rewards credited to your balance.`,
    link: "/app/staking",
  });
  revalidatePath("/app/staking");
  revalidatePath("/app");
  return { success: `${money(amount)} staked in ${plan.name}. Daily rewards will credit automatically.` };
}

export async function activateMiningAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const settings = await getSettings();
  if (settings.mining_enabled === "false") return { error: "Cloud mining is temporarily unavailable." };
  const msg = await kycBlockMessage(user, "mining");
  if (msg) return { error: msg };
  const planId = Number(formData.get("plan_id"));
  const amount = Number(formData.get("amount"));
  if (!Number.isFinite(planId) || !Number.isFinite(amount)) return { error: "Select a rig and enter a valid amount." };
  const planRes = await sql<PlanRow>("SELECT * FROM mining_plans WHERE id = $1 AND status = TRUE", [planId]);
  const plan = planRes.rows[0];
  if (!plan) return { error: "Mining plan not found." };
  const min = Number(plan.min_amount);
  const max = Number(plan.max_amount);
  if (amount < min || amount > max) return { error: `Amount must be between ${money(min)} and ${money(max)}.` };

  try {
    await withTransaction(async (client) => {
      const u = await client.query<{ balance: string }>("SELECT balance FROM users WHERE id = $1 FOR UPDATE", [user.id]);
      if (Number(u.rows[0].balance) < amount) throw new Error("Insufficient available balance.");
      await client.query("UPDATE users SET balance = balance - $1 WHERE id = $2", [amount.toFixed(2), user.id]);
      await client.query(
        `INSERT INTO mining_positions (user_id, plan_id, amount, daily_rate, ends_at)
         VALUES ($1,$2,$3,$4, NOW() + ($5 || ' days')::interval)`,
        [user.id, plan.id, amount.toFixed(2), plan.daily_rate, String(plan.duration_days ?? 30)],
      );
      await client.query(
        `INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'debit',$2,$3)`,
        [user.id, amount.toFixed(2), `Cloud mining — ${plan.name}`],
      );
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not start mining." };
  }
  await notifyUser(user.id, {
    kind: "earn",
    title: `Mining started — ${plan.name}`,
    body: `${money(amount)} allocated to ${plan.name}. Daily mining income will be credited to your balance.`,
    link: "/app/mining",
  });
  revalidatePath("/app/mining");
  revalidatePath("/app");
  return { success: `${money(amount)} allocated to ${plan.name}. Daily rewards start accruing now.` };
}

async function closePosition(table: "staking_positions" | "mining_positions", id: number, userId: number) {
  return withTransaction(async (client) => {
    const res = await client.query<{ id: number; amount: string; status: string }>(
      `SELECT id, amount::text, status FROM ${table} WHERE id = $1 AND user_id = $2 FOR UPDATE`,
      [id, userId],
    );
    const pos = res.rows[0];
    if (!pos || pos.status !== "active") throw new Error("Active position not found.");
    const amount = Number(pos.amount);
    await client.query(`UPDATE ${table} SET status = 'completed', ends_at = NOW() WHERE id = $1`, [id]);
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [amount.toFixed(2), userId]);
    await client.query(
      `INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)`,
      [userId, amount.toFixed(2), `Principal returned from ${table === "staking_positions" ? "staking" : "mining"}`],
    );
  });
}

export async function closeStakingAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  if (Number.isFinite(id)) await closePosition("staking_positions", id, user.id).catch(() => {});
  revalidatePath("/app/staking");
  revalidatePath("/app");
}

export async function closeMiningAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  if (Number.isFinite(id)) await closePosition("mining_positions", id, user.id).catch(() => {});
  revalidatePath("/app/mining");
  revalidatePath("/app");
}
