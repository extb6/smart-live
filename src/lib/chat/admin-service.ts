import bcrypt from "bcryptjs";
import { sql, withTransaction } from "../db";
import type { User } from "../types";
import { emitChatEvent, logAgentActivity } from "./events";
import { getChatSettings, type ChatSettings } from "./settings";
import { sanitizeLinks } from "./ai";
import type { KbLink } from "./knowledge-base";

function makeCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "RC";
  for (let i = 0; i < 6; i += 1) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export type AgentAccountInput = {
  name?: unknown;
  username?: unknown;
  email?: unknown;
  password?: unknown;
  role?: unknown;
  status?: unknown;
};

export type AgentAccountView = {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
};

export async function createAgentAccount(admin: User, input: AgentAccountInput): Promise<{ ok: boolean; error?: string; agent?: AgentAccountView }> {
  if (admin.role !== "admin") return { ok: false, error: "Only administrators can create agent accounts." };
  const name = String(input.name ?? "").trim().slice(0, 80);
  const username = String(input.username ?? "").trim().toLowerCase();
  const email = String(input.email ?? "").trim().toLowerCase();
  const password = String(input.password ?? "");
  const role = input.role === "admin" ? "admin" : "agent";
  if (!name || !username || !email || !password) return { ok: false, error: "Name, username, email and password are required." };
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { ok: false, error: "Username must be 3–20 characters (letters, numbers, underscore)." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (password.length < 8) return { ok: false, error: "Password must be at least 8 characters." };

  const existing = await sql("SELECT id FROM users WHERE lower(email) = $1 OR lower(username) = $2 LIMIT 1", [email, username]);
  if (existing.rowCount && existing.rowCount > 0) return { ok: false, error: "An account with that email or username already exists." };

  let code = makeCode();
  for (let i = 0; i < 6; i += 1) {
    const clash = await sql("SELECT id FROM users WHERE referral_code = $1", [code]);
    if (!clash.rowCount) break;
    code = makeCode();
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    const res = await sql<{ id: number; name: string; username: string; email: string; role: string; status: string; created_at: string }>(
      `INSERT INTO users (name, username, email, password_hash, role, admin_role, referral_code, kyc_status, status, email_verified, balance)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'verified','active',TRUE,0)
       RETURNING id, name, username, email, role, status, created_at`,
      [name, username, email, hash, role, role === "admin" ? "support_admin" : "", code],
    );
    const row = res.rows[0];
    await logAgentActivity(admin.id, "created_agent", null, `Created ${role} account for ${name} (${email})`);
    await emitChatEvent({ type: "agent_created", actorType: "admin", actorId: admin.id, payload: { agentId: row.id, name: row.name, role: row.role } });
    return { ok: true, agent: { id: row.id, name: row.name, username: row.username, email: row.email, role: row.role, status: row.status, createdAt: row.created_at } };
  } catch {
    return { ok: false, error: "Unable to create the account right now. Please try again." };
  }
}

export async function updateAgentAccount(admin: User, id: number, input: AgentAccountInput): Promise<{ ok: boolean; error?: string; agent?: AgentAccountView }> {
  if (admin.role !== "admin") return { ok: false, error: "Only administrators can edit agent accounts." };
  const targetRes = await sql<{ id: number; name: string; username: string; email: string; role: string; status: string; created_at: string; admin_role: string }>(
    "SELECT id, name, username, email, role, status, created_at, admin_role FROM users WHERE id = $1",
    [id],
  );
  const target = targetRes.rows[0];
  if (!target || !["agent", "admin"].includes(target.role)) return { ok: false, error: "Agent account not found." };
  if (target.role === "admin" && target.id !== admin.id) return { ok: false, error: "Other administrator accounts can only be managed by their owner." };

  const name = input.name === undefined ? target.name : String(input.name).trim().slice(0, 80);
  const username = input.username === undefined ? target.username : String(input.username).trim().toLowerCase();
  const email = input.email === undefined ? target.email : String(input.email).trim().toLowerCase();
  const status = input.status === undefined ? target.status : input.status === "suspended" ? "suspended" : "active";
  const password = input.password === undefined ? "" : String(input.password);

  if (!name || !username || !email) return { ok: false, error: "Name, username and email are required." };
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { ok: false, error: "Username must be 3–20 characters (letters, numbers, underscore)." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (password && password.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
  if (target.id === admin.id && status === "suspended") return { ok: false, error: "You cannot suspend your own account." };

  const clash = await sql("SELECT id FROM users WHERE (lower(email) = $1 OR lower(username) = $2) AND id <> $3 LIMIT 1", [email, username, id]);
  if (clash.rowCount && clash.rowCount > 0) return { ok: false, error: "That email or username is already in use." };

  try {
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      await sql(
        "UPDATE users SET name = $2, username = $3, email = $4, status = $5, password_hash = $6 WHERE id = $1",
        [id, name, username, email, status, hash],
      );
    } else {
      await sql("UPDATE users SET name = $2, username = $3, email = $4, status = $5 WHERE id = $1", [id, name, username, email, status]);
    }
    if (status === "suspended") {
      await sql("UPDATE chat_agent_presence SET status = 'offline', updated_at = NOW() WHERE user_id = $1", [id]).catch(() => {});
      await sql("UPDATE chat_conversations SET agent_typing_until = NULL WHERE agent_typing_id = $1", [id]).catch(() => {});
      await sql("DELETE FROM chat_push_subscriptions WHERE user_id = $1", [id]).catch(() => {});
    }
    const action = status === "suspended" && target.status !== "suspended" ? "suspended_agent" : "updated_agent";
    await logAgentActivity(admin.id, action, null, `${action === "suspended_agent" ? "Suspended" : "Updated"} ${name} (${email})`);
    await emitChatEvent({
      type: status === "suspended" && target.status !== "suspended" ? "agent_suspended" : "agent_updated",
      actorType: "admin",
      actorId: admin.id,
      payload: { agentId: id, name, status },
    });
    return { ok: true, agent: { id, name, username, email, role: target.role, status, createdAt: target.created_at } };
  } catch {
    return { ok: false, error: "Unable to update the account right now. Please try again." };
  }
}

export async function deleteAgentAccount(admin: User, id: number): Promise<{ ok: boolean; error?: string }> {
  if (admin.role !== "admin") return { ok: false, error: "Only administrators can delete agent accounts." };
  if (id === admin.id) return { ok: false, error: "You cannot delete your own account." };
  const targetRes = await sql<{ id: number; name: string; email: string; role: string }>("SELECT id, name, email, role FROM users WHERE id = $1", [id]);
  const target = targetRes.rows[0];
  if (!target) return { ok: false, error: "Agent account not found." };
  if (target.role !== "agent") return { ok: false, error: "Only agent accounts can be deleted here. Administrator accounts are protected." };
  try {
    await withTransaction(async (client) => {
      // Conversations assigned to the removed agent go back to the waiting queue for the team.
      const open = await client.query<{ id: number; visitor_id: string }>(
        "SELECT id, visitor_id FROM chat_conversations WHERE assigned_agent_id = $1 AND status = 'assigned'",
        [id],
      );
      await client.query(
        `UPDATE chat_conversations SET assigned_agent_id = NULL, assigned_at = NULL, status = 'waiting',
           handoff_requested_at = COALESCE(handoff_requested_at, NOW()),
           handoff_reason = CASE WHEN handoff_reason = '' THEN 'agent_removed' ELSE handoff_reason END,
           agent_typing_until = NULL, updated_at = NOW()
         WHERE assigned_agent_id = $1 AND status = 'assigned'`,
        [id],
      );
      await client.query("UPDATE chat_conversations SET assigned_agent_id = NULL WHERE assigned_agent_id = $1", [id]);
      await client.query("DELETE FROM users WHERE id = $1", [id]);
      for (const conv of open.rows) {
        await client.query(
          `INSERT INTO chat_events (type, conversation_id, visitor_id, actor_type, actor_id, payload)
           VALUES ('handoff_requested', $1, $2, 'admin', $3, $4::jsonb)`,
          [conv.id, conv.visitor_id, admin.id, JSON.stringify({ reason: "agent_removed", label: "Visitor" })],
        );
      }
    });
    await logAgentActivity(admin.id, "deleted_agent", null, `Deleted agent ${target.name} (${target.email})`);
    await emitChatEvent({ type: "agent_deleted", actorType: "admin", actorId: admin.id, payload: { agentId: id, name: target.name } });
    return { ok: true };
  } catch {
    return { ok: false, error: "Unable to delete the agent account right now." };
  }
}

export type AdminChatSettingsView = Omit<ChatSettings, "vapidPrivate"> & { pushReady: boolean; aiProviderConfigured: boolean };

export async function getAdminChatSettings(): Promise<AdminChatSettingsView> {
  const s = await getChatSettings();
  const { vapidPrivate: _private, ...rest } = s;
  void _private;
  return {
    ...rest,
    pushReady: Boolean(s.vapidPublic && s.vapidPrivate),
    aiProviderConfigured: Boolean(process.env.CHAT_AI_API_KEY || process.env.OPENAI_API_KEY),
  };
}

export type KnowledgeRow = {
  id: number;
  title: string;
  category: string;
  question: string;
  keywords: string;
  answer: string;
  links: KbLink[];
  status: boolean;
  sort: number;
  createdAt: string;
  updatedAt: string;
};

export async function listCustomKnowledge(): Promise<KnowledgeRow[]> {
  const res = await sql<{
    id: number; title: string; category: string; question: string; keywords: string; answer: string;
    links: KbLink[] | null; status: boolean; sort: number; created_at: string; updated_at: string;
  }>("SELECT * FROM chat_knowledge ORDER BY sort, id");
  return res.rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category || "General",
    question: r.question || "",
    keywords: r.keywords || "",
    answer: r.answer,
    links: sanitizeLinks(r.links || []),
    status: Boolean(r.status),
    sort: r.sort || 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function saveCustomKnowledge(
  admin: User,
  input: { id?: number; title?: unknown; category?: unknown; question?: unknown; keywords?: unknown; answer?: unknown; links?: unknown; status?: unknown; sort?: unknown },
): Promise<{ ok: boolean; error?: string; row?: KnowledgeRow }> {
  if (admin.role !== "admin") return { ok: false, error: "Only administrators can manage the knowledge base." };
  const title = String(input.title ?? "").trim().slice(0, 160);
  const category = String(input.category ?? "General").trim().slice(0, 60) || "General";
  const question = String(input.question ?? "").trim().slice(0, 300);
  const keywords = String(input.keywords ?? "").trim().slice(0, 600);
  const answer = String(input.answer ?? "").trim().slice(0, 5000);
  const status = input.status === undefined ? true : input.status === true || input.status === "true";
  const sort = Number.isFinite(Number(input.sort)) ? Math.trunc(Number(input.sort)) : 0;
  if (!title || !answer) return { ok: false, error: "A title and answer are required." };
  let links: KbLink[] = [];
  if (Array.isArray(input.links)) {
    links = sanitizeLinks(input.links);
  } else if (typeof input.links === "string" && input.links.trim()) {
    try {
      links = sanitizeLinks(JSON.parse(input.links));
    } catch {
      links = sanitizeLinks(
        input.links
          .split("\n")
          .map((line) => {
            const [label, href] = line.split("|").map((p) => p.trim());
            return { label: label || href, href: href || label };
          })
          .filter((l) => l.href),
      );
    }
  }
  const id = Number(input.id) || 0;
  try {
    const res = id
      ? await sql<{ id: number }>(
          `UPDATE chat_knowledge SET title=$2, category=$3, question=$4, keywords=$5, answer=$6, links=$7::jsonb, status=$8, sort=$9, updated_at=NOW()
           WHERE id=$1 RETURNING id`,
          [id, title, category, question, keywords, answer, JSON.stringify(links), status, sort],
        )
      : await sql<{ id: number }>(
          `INSERT INTO chat_knowledge (title, category, question, keywords, answer, links, status, sort)
           VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8) RETURNING id`,
          [title, category, question, keywords, answer, JSON.stringify(links), status, sort],
        );
    if (!res.rows[0]) return { ok: false, error: "Knowledge article not found." };
    await logAgentActivity(admin.id, id ? "updated_knowledge" : "created_knowledge", null, `${id ? "Updated" : "Created"} article “${title}”`);
    const rows = await listCustomKnowledge();
    return { ok: true, row: rows.find((r) => r.id === res.rows[0].id) };
  } catch {
    return { ok: false, error: "Unable to save the article right now." };
  }
}

export async function deleteCustomKnowledge(admin: User, id: number): Promise<{ ok: boolean; error?: string }> {
  if (admin.role !== "admin") return { ok: false, error: "Only administrators can manage the knowledge base." };
  const res = await sql<{ title: string }>("DELETE FROM chat_knowledge WHERE id = $1 RETURNING title", [id]);
  if (!res.rows[0]) return { ok: false, error: "Article not found." };
  await logAgentActivity(admin.id, "deleted_knowledge", null, `Deleted article “${res.rows[0].title}”`);
  return { ok: true };
}
