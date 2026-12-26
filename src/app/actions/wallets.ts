"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { sql, withTransaction } from "@/lib/db";
import { getControls } from "@/lib/controls";
import { notifyUser } from "@/lib/notify";

export type WalletState = { error?: string; success?: string };

export type SavedWallet = {
  id: number;
  label: string;
  currency: string;
  network: string;
  address: string;
  is_default: boolean;
  created_at: string;
};

export async function getSavedWallets(userId: number): Promise<SavedWallet[]> {
  const res = await sql<{
    id: number; label: string; currency: string; network: string;
    address: string; is_default: boolean; created_at: string;
  }>("SELECT * FROM user_wallets WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC", [userId]);
  return res.rows;
}

export async function saveWalletAction(_prev: WalletState, formData: FormData): Promise<WalletState> {
  const user = await requireUser();
  const controls = await getControls();
  if (!controls.withdrawals_enabled) return { error: "Wallet management is temporarily unavailable." };
  const label = String(formData.get("label") || "").trim().slice(0, 60);
  const currency = String(formData.get("currency") || "USDT").trim().toUpperCase().slice(0, 20);
  const network = String(formData.get("network") || "").trim().slice(0, 40);
  const address = String(formData.get("address") || "").trim();
  const makeDefault = formData.get("is_default") === "on";
  if (!label || !currency || !network) return { error: "Label, asset and network are required." };
  if (address.length < 12 || address.length > 200 || /[^A-Za-z0-9._:\-@/ ]/.test(address)) {
    return { error: "Enter a valid wallet address (12–200 characters)." };
  }
  const id = Number(formData.get("id") || 0);
  await withTransaction(async (client) => {
    if (makeDefault) {
      await client.query("UPDATE user_wallets SET is_default = FALSE WHERE user_id = $1", [user.id]);
    }
    if (id > 0) {
      const existing = await client.query("SELECT id FROM user_wallets WHERE id = $1 AND user_id = $2", [id, user.id]);
      if (!existing.rows[0]) throw new Error("Wallet not found.");
      await client.query(
        `UPDATE user_wallets SET label = $1, currency = $2, network = $3, address = $4,
           is_default = $5, updated_at = NOW() WHERE id = $6 AND user_id = $7`,
        [label, currency, network, address, makeDefault, id, user.id],
      );
    } else {
      const count = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM user_wallets WHERE user_id = $1", [user.id]);
      await client.query(
        `INSERT INTO user_wallets (user_id, label, currency, network, address, is_default)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [user.id, label, currency, network, address, makeDefault || Number(count.rows[0].count) === 0],
      );
    }
  });
  await notifyUser(user.id, {
    kind: "wallet",
    title: "Withdrawal wallet saved",
    body: `${label} (${currency} · ${network}) was added to your saved payout wallets.`,
    link: "/app/wallets",
  });
  revalidatePath("/app/wallets");
  revalidatePath("/app/withdrawals");
  return { success: `Wallet "${label}" saved.` };
}

export async function deleteWalletAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await sql("DELETE FROM user_wallets WHERE id = $1 AND user_id = $2", [id, user.id]);
  revalidatePath("/app/wallets");
  revalidatePath("/app/withdrawals");
}

export async function setDefaultWalletAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  await withTransaction(async (client) => {
    await client.query("UPDATE user_wallets SET is_default = FALSE WHERE user_id = $1", [user.id]);
    await client.query("UPDATE user_wallets SET is_default = TRUE WHERE id = $1 AND user_id = $2", [id, user.id]);
  });
  revalidatePath("/app/wallets");
  revalidatePath("/app/withdrawals");
}
