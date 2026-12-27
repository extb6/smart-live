import { getSessionUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { getAdminChatSettings } from "@/lib/chat/admin-service";
import { saveChatSettings } from "@/lib/chat/settings";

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
    return ok({ settings: await getAdminChatSettings() });
  } catch {
    return fail("Unable to load chat settings.", 500);
  }
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return fail("Unauthorized", 401);
  try {
    const body = await readJson(req);
    const input = (body.settings && typeof body.settings === "object" ? body.settings : body) as Record<string, unknown>;
    const result = await saveChatSettings(input);
    return ok({ saved: result.saved, skipped: result.skipped, settings: await getAdminChatSettings() });
  } catch (err) {
    console.error("[chat/admin/settings]", err);
    return fail("Unable to save chat settings right now.", 500);
  }
}
