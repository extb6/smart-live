import { ok, readJson } from "@/lib/chat/api";
import { setVisitorTyping } from "@/lib/chat/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const visitorId = String(body.visitorId || "");
    if (visitorId) await setVisitorTyping(visitorId, body.typing === true);
    return ok({});
  } catch {
    return ok({});
  }
}
