import { fail, ok, readJson } from "@/lib/chat/api";
import { heartbeatVisitor } from "@/lib/chat/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const visitorId = String(body.visitorId || "");
    if (!visitorId) return fail("Missing visitor.", 400);
    await heartbeatVisitor(visitorId, typeof body.visitId === "string" ? body.visitId : undefined);
    return ok({});
  } catch {
    return fail("Unable to update presence.", 500);
  }
}
