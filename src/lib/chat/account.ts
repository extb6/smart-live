import { sql } from "../db";

export type AccountSnapshot = {
  userId: number;
  firstName: string;
  email: string;
  kycStatus: string;
  balance: number;
  pendingDeposits: number;
  recentDeposits: { ref: string; amount: number; method: string; status: string; created_at: string }[];
  pendingWithdrawals: number;
  recentWithdrawals: { ref: string; amount: number; method: string; status: string; created_at: string }[];
  activePlans: { name: string; capital: number; profit: number; expires_at: string; status: string }[];
  activeBots: { name: string; capital: number; profit: number; expires_at: string; status: string }[];
  recoveryCases: { project: string; status: string; created_at: string }[];
  unreadNotifications: number;
};

/** Customer-safe snapshot of a signed-in visitor's own account, used for personalised AI answers. */
export async function getAccountSnapshot(userId: number): Promise<AccountSnapshot | null> {
  try {
    const userRes = await sql<{ name: string; email: string; kyc_status: string; balance: string }>(
      "SELECT name, email, kyc_status, balance::text FROM users WHERE id = $1 AND role = 'user'",
      [userId],
    );
    const user = userRes.rows[0];
    if (!user) return null;
    const [depRes, wdRes, planRes, botRes, recRes, notifRes] = await Promise.all([
      sql<{ ref: string; amount: string; method: string; status: string; created_at: string }>(
        "SELECT ref, amount::text, method, status, created_at FROM deposits WHERE user_id = $1 ORDER BY created_at DESC LIMIT 4",
        [userId],
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ ref: string; amount: string; method: string; status: string; created_at: string }>(
        "SELECT ref, amount::text, method, status, created_at FROM withdrawals WHERE user_id = $1 ORDER BY created_at DESC LIMIT 4",
        [userId],
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ name: string; capital: string; profit: string; expires_at: string; status: string }>(
        `SELECT p.name, a.capital::text, a.profit::text, a.expires_at, a.status
         FROM plan_activations a JOIN plans p ON p.id = a.plan_id
         WHERE a.user_id = $1 ORDER BY (a.status = 'active') DESC, a.created_at DESC LIMIT 5`,
        [userId],
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ name: string; capital: string; profit: string; expires_at: string; status: string }>(
        `SELECT b.name, a.capital::text, a.profit::text, a.expires_at, a.status
         FROM bot_activations a JOIN bots b ON b.id = a.bot_id
         WHERE a.user_id = $1 ORDER BY (a.status = 'active') DESC, a.created_at DESC LIMIT 5`,
        [userId],
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ project_name: string; status: string; created_at: string }>(
        "SELECT project_name, status, created_at FROM fund_recovery_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 3",
        [userId],
      ).catch(() => ({ rows: [] as never[] })),
      sql<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM notifications WHERE audience = 'user' AND user_id = $1 AND read_at IS NULL",
        [userId],
      ).catch(() => ({ rows: [{ count: "0" }] })),
    ]);
    return {
      userId,
      firstName: (user.name || "there").split(" ")[0],
      email: user.email,
      kycStatus: user.kyc_status || "none",
      balance: Number(user.balance || 0),
      pendingDeposits: depRes.rows.filter((d) => d.status === "pending").length,
      recentDeposits: depRes.rows.map((d) => ({ ...d, amount: Number(d.amount) })),
      pendingWithdrawals: wdRes.rows.filter((d) => d.status === "pending").length,
      recentWithdrawals: wdRes.rows.map((d) => ({ ...d, amount: Number(d.amount) })),
      activePlans: planRes.rows.map((p) => ({ ...p, capital: Number(p.capital), profit: Number(p.profit) })),
      activeBots: botRes.rows.map((b) => ({ ...b, capital: Number(b.capital), profit: Number(b.profit) })),
      recoveryCases: recRes.rows.map((r) => ({ project: r.project_name, status: r.status, created_at: r.created_at })),
      unreadNotifications: Number(notifRes.rows[0]?.count ?? 0),
    };
  } catch {
    return null;
  }
}

const fmtMoney = (v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

function statusLabel(s: string): string {
  switch (s) {
    case "pending":
      return "pending review";
    case "approved":
    case "completed":
      return "completed";
    case "rejected":
    case "declined":
      return "declined";
    case "cancelled":
      return "cancelled";
    case "active":
      return "active";
    default:
      return s.replace(/_/g, " ");
  }
}

/** Turn an account snapshot into a warm, specific answer for the visitor's own account question. */
export function describeAccount(snap: AccountSnapshot, topic: "deposits" | "withdrawals" | "kyc" | "plans" | "bots" | "recovery" | "overview"): string {
  const name = snap.firstName;
  const kyc =
    snap.kycStatus === "verified"
      ? "Your identity is verified ✅"
      : snap.kycStatus === "pending"
        ? "Your KYC verification is currently under review"
        : snap.kycStatus === "rejected"
          ? "Your latest KYC submission needs attention"
          : "Your identity hasn't been verified yet";

  if (topic === "kyc") {
    if (snap.kycStatus === "verified") {
      return `Good news, ${name} — ${kyc}, so KYC-gated features like trading and withdrawals are unlocked for you. Is there anything else I can help you with?`;
    }
    if (snap.kycStatus === "pending") {
      return `Thanks for checking, ${name}. ${kyc}. Most reviews finish within 24 hours, and you'll be notified as soon as it's done. You can follow the status anytime in Settings → Profile & KYC.`;
    }
    if (snap.kycStatus === "rejected") {
      return `I'm sorry for the hassle, ${name}. ${kyc}. The usual reasons are blurry photos, an expired ID or a name mismatch. Please submit a fresh, clear document and selfie from Settings → Profile & KYC — or tell me and I'll connect you with a specialist to review it.`;
    }
    return `Thanks for asking, ${name}. ${kyc}. Completing KYC takes just a few minutes with a government-issued ID and a selfie, and it unlocks trading, withdrawals, plans and more. You can start right from Settings → Profile & KYC.`;
  }

  if (topic === "deposits") {
    if (!snap.recentDeposits.length) {
      return `I don't see any deposits on your account yet, ${name}. Once you submit one from the Deposits page, its status and reference will appear here and I can help you track it.`;
    }
    const lines = snap.recentDeposits
      .map((d) => `• ${fmtMoney(d.amount)} via ${d.method} — ${statusLabel(d.status)} (ref ${d.ref})`)
      .join("\n");
    const pendingNote = snap.pendingDeposits
      ? `You have ${snap.pendingDeposits} deposit${snap.pendingDeposits > 1 ? "s" : ""} awaiting confirmation. If you've already paid, make sure the payment proof is uploaded — our team credits deposits once the transfer is confirmed.`
      : "None of your recent deposits are waiting on us right now.";
    return `Here's your latest deposit activity, ${name}:\n${lines}\n\n${pendingNote}`;
  }

  if (topic === "withdrawals") {
    if (!snap.recentWithdrawals.length) {
      return `You haven't requested a withdrawal yet, ${name}. When you do, the amount, method and status will show here. ${snap.kycStatus === "verified" ? "Your account is KYC-verified, so you're all set to withdraw." : "Just remember withdrawals require a verified identity first."}`;
    }
    const lines = snap.recentWithdrawals
      .map((d) => `• ${fmtMoney(d.amount)} via ${d.method} — ${statusLabel(d.status)} (ref ${d.ref})`)
      .join("\n");
    const pendingNote = snap.pendingWithdrawals
      ? `You have ${snap.pendingWithdrawals} withdrawal${snap.pendingWithdrawals > 1 ? "s" : ""} still in review. Withdrawals go through a security check before payout; if it's taking longer than expected, I can bring in a specialist to check it.`
      : "None of your recent withdrawals are pending right now.";
    return `Here's your latest withdrawal activity, ${name}:\n${lines}\n\n${pendingNote}`;
  }

  if (topic === "plans") {
    if (!snap.activePlans.length) {
      return `You don't have any plans yet, ${name}. Your available balance is ${fmtMoney(snap.balance)}, and plans start from around $100. Tell me your budget and I'll recommend a plan that fits — or browse them on the Plans page.`;
    }
    const lines = snap.activePlans
      .map((p) => `• ${p.name} — ${fmtMoney(p.capital)} allocated, ${fmtMoney(p.profit)} profit earned, ${statusLabel(p.status)}`)
      .join("\n");
    return `Here's a look at your plans, ${name}:\n${lines}\n\nProfits are credited on each plan's payout schedule and your capital returns when the cycle ends. Would you like help with a payout, a new plan, or anything else?`;
  }

  if (topic === "bots") {
    if (!snap.activeBots.length) {
      return `You don't have an active Recoverly Bot yet, ${name}. Bots are managed strategies with their own return bands and cycles — happy to help you compare them, or you can browse them under Recoverly Bots.`;
    }
    const lines = snap.activeBots
      .map((b) => `• ${b.name} — ${fmtMoney(b.capital)} capital, ${fmtMoney(b.profit)} profit so far, ${statusLabel(b.status)}`)
      .join("\n");
    return `Here's your Recoverly Bots snapshot, ${name}:\n${lines}\n\nProfits accrue automatically and your capital returns at the end of the bot's cycle. Anything you'd like me to explain about them?`;
  }

  if (topic === "recovery") {
    if (!snap.recoveryCases.length) {
      return `I don't see a fund recovery request on your account yet, ${name}. If you've lost funds to a scam or unauthorised transaction, you can submit the details from the Fund Recovery page and our team will review your case.`;
    }
    const lines = snap.recoveryCases.map((r) => `• ${r.project || "Recovery case"} — ${statusLabel(r.status)}`).join("\n");
    return `Here's the status of your fund recovery request${snap.recoveryCases.length > 1 ? "s" : ""}, ${name}:\n${lines}\n\nYou can see the full timeline and any next steps on the Fund Recovery page. If you'd like a deeper update, I can connect you with a specialist.`;
  }

  return `Here's a quick overview of your account, ${name}: available balance ${fmtMoney(snap.balance)}, ${kyc.toLowerCase()}, ${snap.activePlans.length} plan${snap.activePlans.length === 1 ? "" : "s"} and ${snap.activeBots.length} bot${snap.activeBots.length === 1 ? "" : "s"} in progress, ${snap.pendingDeposits} pending deposit${snap.pendingDeposits === 1 ? "" : "s"} and ${snap.pendingWithdrawals} pending withdrawal${snap.pendingWithdrawals === 1 ? "" : "s"}. What would you like to check in detail?`;
}
