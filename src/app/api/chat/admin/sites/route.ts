import { getSessionUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { createSite, deleteSite, listSites, updateSite } from "@/lib/chat/sites";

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
    return ok({ sites: await listSites() });
  } catch (err) {
    console.error("[chat/admin/sites]", err);
    return fail("Unable to load connected websites.", 500);
  }
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const result = await createSite(admin, { name: body.name, domain: body.domain });
    if (!result.ok) return fail(result.error || "Unable to connect the website.", 400);
    return ok({ site: result.site, sites: result.sites ?? [] });
  } catch (err) {
    console.error("[chat/admin/sites:post]", err);
    return fail("Unable to connect the website right now.", 500);
  }
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const id = Number(body.id);
    if (!Number.isFinite(id) || id <= 0) return fail("Website not found.", 404);
    const result = await updateSite(admin, id, { name: body.name, domain: body.domain, status: body.status });
    if (!result.ok) return fail(result.error || "Unable to update the website.", 400);
    return ok({ site: result.site, sites: result.sites ?? [] });
  } catch (err) {
    console.error("[chat/admin/sites:patch]", err);
    return fail("Unable to update the website right now.", 500);
  }
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Unauthorized", 401);
  try {
    const id = Number(new URL(req.url).searchParams.get("id"));
    if (!Number.isFinite(id) || id <= 0) return fail("Website not found.", 404);
    const result = await deleteSite(admin, id);
    if (!result.ok) return fail(result.error || "Unable to remove the website.", 400);
    return ok({ sites: result.sites ?? [] });
  } catch (err) {
    console.error("[chat/admin/sites:delete]", err);
    return fail("Unable to remove the website right now.", 500);
  }
}
