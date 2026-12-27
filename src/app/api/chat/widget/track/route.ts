import { fail, ok, readJson } from "@/lib/chat/api";
import { trackVisitorPage } from "@/lib/chat/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const visitorId = String(body.visitorId || "");
    if (!visitorId) return fail("Missing visitor.", 400);
    const data = await trackVisitorPage({
      visitorId,
      visitId: typeof body.visitId === "string" ? body.visitId : undefined,
      page: String(body.page || "/"),
      title: typeof body.title === "string" ? body.title : "",
      referrer: typeof body.referrer === "string" ? body.referrer : "",
    });
    return ok(data);
  } catch (err) {
    console.error("[chat/track]", err);
    return fail("Unable to track page.", 500);
  }
}
