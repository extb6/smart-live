import { getSessionUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { deleteCustomKnowledge, listCustomKnowledge, saveCustomKnowledge } from "@/lib/chat/admin-service";
import { PUBLIC_KNOWLEDGE_BASE } from "@/lib/chat/knowledge-base";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireAdmin() {
  const user = await getSessionUser().catch(() => null);
  return user && user.role === "admin" ? user : null;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return fail("Unauthorized", 401);
  try {
    const custom = await listCustomKnowledge();
    const builtin = PUBLIC_KNOWLEDGE_BASE.map((e) => ({
      id: e.id,
      title: e.title,
      category: e.category,
      question: e.question,
      keywords: e.keywords.join(", "),
      answer: e.answer,
      links: e.links || [],
      builtin: true,
    }));
    return ok({ custom, builtin });
  } catch {
    return fail("Unable to load the knowledge base.", 500);
  }
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const result = await saveCustomKnowledge(admin, body);
    if (!result.ok) return fail(result.error || "Unable to save article.", 400);
    return ok({ row: result.row, custom: await listCustomKnowledge() });
  } catch (err) {
    console.error("[chat/admin/knowledge POST]", err);
    return fail("Unable to save the article right now.", 500);
  }
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Unauthorized", 401);
  try {
    const url = new URL(req.url);
    let id = Number(url.searchParams.get("id") || 0);
    if (!id) {
      const body = await readJson(req);
      id = Number(body.id || 0);
    }
    if (!id) return fail("Missing article id.", 400);
    const result = await deleteCustomKnowledge(admin, id);
    if (!result.ok) return fail(result.error || "Unable to delete article.", 400);
    return ok({ custom: await listCustomKnowledge() });
  } catch {
    return fail("Unable to delete the article right now.", 500);
  }
}
