import { getSessionUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { createAgentAccount, deleteAgentAccount, updateAgentAccount } from "@/lib/chat/admin-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireAdmin() {
  const user = await getSessionUser().catch(() => null);
  return user && user.role === "admin" ? user : null;
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const result = await createAgentAccount(admin, body);
    if (!result.ok) return fail(result.error || "Unable to create agent.", 400);
    return ok({ agent: result.agent });
  } catch (err) {
    console.error("[chat/admin/agents POST]", err);
    return fail("Unable to create the agent account right now.", 500);
  }
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const id = Number(body.id || 0);
    if (!id) return fail("Missing agent id.", 400);
    const result = await updateAgentAccount(admin, id, body);
    if (!result.ok) return fail(result.error || "Unable to update agent.", 400);
    return ok({ agent: result.agent });
  } catch (err) {
    console.error("[chat/admin/agents PATCH]", err);
    return fail("Unable to update the agent account right now.", 500);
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
    if (!id) return fail("Missing agent id.", 400);
    const result = await deleteAgentAccount(admin, id);
    if (!result.ok) return fail(result.error || "Unable to delete agent.", 400);
    return ok({ deleted: id });
  } catch (err) {
    console.error("[chat/admin/agents DELETE]", err);
    return fail("Unable to delete the agent account right now.", 500);
  }
}
