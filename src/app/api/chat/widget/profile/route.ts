import { fail, ok, readJson } from "@/lib/chat/api";
import { updateVisitorProfile } from "@/lib/chat/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const visitorId = String(body.visitorId || "");
    if (!visitorId) return fail("Session expired.", 400);
    const data = await updateVisitorProfile(visitorId, { name: body.name, email: body.email });
    if (!data.ok) return fail(data.error || "Unable to save details.", 400);
    return ok({
      visitor: {
        id: data.visitor!.id,
        name: data.visitor!.name,
        email: data.visitor!.email,
      },
    });
  } catch {
    return fail("Unable to save your details right now.", 500);
  }
}
