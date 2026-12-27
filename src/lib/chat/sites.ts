import crypto from "node:crypto";
import { sql } from "../db";
import type { User } from "../types";

export type ChatSiteRow = {
  id: number;
  name: string;
  domain: string;
  site_key: string;
  status: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
};

export type ChatSiteView = {
  id: number;
  name: string;
  domain: string;
  siteKey: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  online: number;
  conversations: number;
  lastActivityAt: string | null;
};

export type SiteInput = { name?: unknown; domain?: unknown; status?: unknown };

const SITE_KEY_RE = /^rc_live_[a-f0-9]{24}$/;

export function newSiteKey(): string {
  return `rc_live_${crypto.randomBytes(12).toString("hex")}`;
}

export function isSiteKey(value: unknown): boolean {
  return typeof value === "string" && SITE_KEY_RE.test(value.trim());
}

/** Normalise a website address to a bare hostname: "https://www.Acme.com/shop" → "acme.com". */
export function normalizeDomain(input: unknown): string {
  let raw = String(input ?? "").trim().toLowerCase();
  if (!raw) return "";
  raw = raw.replace(/^[a-z][a-z0-9+.-]*:\/\//, "");
  raw = raw.split(/[/?#]/)[0];
  raw = raw.replace(/^[^@]*@/, "");
  raw = raw.replace(/:\d+$/, "");
  raw = raw.replace(/\.+$/, "");
  if (!raw || raw.length > 190) return "";
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/.test(raw)) return "";
  if (raw.includes("..")) return "";
  return raw;
}

function toView(r: ChatSiteRow & { online?: string | number; conversations?: string | number; last_activity_at?: string | null }): ChatSiteView {
  return {
    id: r.id,
    name: r.name,
    domain: r.domain,
    siteKey: r.site_key,
    status: r.status,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    online: Number(r.online ?? 0),
    conversations: Number(r.conversations ?? 0),
    lastActivityAt: r.last_activity_at ?? null,
  };
}

export async function listSites(): Promise<ChatSiteView[]> {
  const res = await sql<ChatSiteRow & { online: string; conversations: string; last_activity_at: string | null }>(
    `SELECT s.*,
       (SELECT COUNT(*)::text FROM chat_visitors v
         WHERE v.site_id = s.id AND v.is_online = TRUE AND v.last_seen_at > NOW() - INTERVAL '75 seconds') AS online,
       (SELECT COUNT(*)::text FROM chat_conversations c WHERE c.site_id = s.id) AS conversations,
       (SELECT MAX(c.updated_at) FROM chat_conversations c WHERE c.site_id = s.id) AS last_activity_at
     FROM chat_sites s
     ORDER BY s.created_at DESC, s.id DESC`,
  );
  return res.rows.map(toView);
}

/** Resolve an active connected website by its public embed key. */
export async function getActiveSiteByKey(key: unknown): Promise<ChatSiteRow | null> {
  if (!isSiteKey(key)) return null;
  const res = await sql<ChatSiteRow>("SELECT * FROM chat_sites WHERE site_key = $1 AND status = 'active' LIMIT 1", [
    String(key).trim(),
  ]);
  return res.rows[0] || null;
}

export async function getSiteById(id: number): Promise<ChatSiteRow | null> {
  if (!Number.isFinite(id) || id <= 0) return null;
  const res = await sql<ChatSiteRow>("SELECT * FROM chat_sites WHERE id = $1", [id]);
  return res.rows[0] || null;
}

function cleanName(input: unknown): string {
  return String(input ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
}

export async function createSite(
  admin: User,
  input: SiteInput,
): Promise<{ ok: boolean; error?: string; site?: ChatSiteView; sites?: ChatSiteView[] }> {
  if (admin.role !== "admin") return { ok: false, error: "Only administrators can connect websites." };
  const name = cleanName(input.name);
  const domain = normalizeDomain(input.domain);
  if (!name) return { ok: false, error: "Enter a name for the website (e.g. Acme Store)." };
  if (!domain) return { ok: false, error: "Enter a valid website address, e.g. acme.com or https://www.acme.com." };

  const clash = await sql("SELECT id FROM chat_sites WHERE domain = $1 LIMIT 1", [domain]);
  if (clash.rowCount && clash.rowCount > 0) return { ok: false, error: "A website with this domain is already connected." };

  let key = newSiteKey();
  for (let i = 0; i < 5; i += 1) {
    const taken = await sql("SELECT id FROM chat_sites WHERE site_key = $1 LIMIT 1", [key]);
    if (!taken.rowCount) break;
    key = newSiteKey();
  }

  try {
    const res = await sql<ChatSiteRow>(
      `INSERT INTO chat_sites (name, domain, site_key, status, created_by)
       VALUES ($1,$2,$3,'active',$4) RETURNING *`,
      [name, domain, key, admin.id],
    );
    return { ok: true, site: toView(res.rows[0]), sites: await listSites() };
  } catch (err) {
    console.error("[chat/sites/create]", err);
    return { ok: false, error: "Unable to connect the website right now. Please try again." };
  }
}

export async function updateSite(
  admin: User,
  id: number,
  input: SiteInput,
): Promise<{ ok: boolean; error?: string; site?: ChatSiteView; sites?: ChatSiteView[] }> {
  if (admin.role !== "admin") return { ok: false, error: "Only administrators can manage websites." };
  const existing = await getSiteById(id);
  if (!existing) return { ok: false, error: "Website not found." };

  const name = input.name === undefined ? existing.name : cleanName(input.name);
  const domain = input.domain === undefined ? existing.domain : normalizeDomain(input.domain);
  const status = input.status === undefined ? existing.status : input.status === "paused" ? "paused" : "active";
  if (!name) return { ok: false, error: "Enter a name for the website." };
  if (!domain) return { ok: false, error: "Enter a valid website address, e.g. acme.com." };

  if (domain !== existing.domain) {
    const clash = await sql("SELECT id FROM chat_sites WHERE domain = $1 AND id <> $2 LIMIT 1", [domain, id]);
    if (clash.rowCount && clash.rowCount > 0) return { ok: false, error: "A website with this domain is already connected." };
  }

  const res = await sql<ChatSiteRow>(
    `UPDATE chat_sites SET name = $2, domain = $3, status = $4, updated_at = NOW() WHERE id = $1 RETURNING *`,
    [id, name, domain, status],
  );
  return { ok: true, site: toView(res.rows[0]), sites: await listSites() };
}

export async function deleteSite(admin: User, id: number): Promise<{ ok: boolean; error?: string; sites?: ChatSiteView[] }> {
  if (admin.role !== "admin") return { ok: false, error: "Only administrators can remove websites." };
  const existing = await getSiteById(id);
  if (!existing) return { ok: false, error: "Website not found." };
  await sql("DELETE FROM chat_sites WHERE id = $1", [id]);
  return { ok: true, sites: await listSites() };
}
