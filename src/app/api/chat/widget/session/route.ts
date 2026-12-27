import { getSessionUser } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/chat/api";
import { registerVisitorSession } from "@/lib/chat/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const user = await getSessionUser().catch(() => null);
    const data = await registerVisitorSession({
      visitorId: body.visitorId,
      visitId: body.visitId,
      siteKey: body.siteKey,
      page: body.page,
      title: body.title,
      referrer: body.referrer,
      language: body.language,
      timezone: body.timezone,
      screen: body.screen,
      user,
      headers: req.headers,
    });
    return ok(data);
  } catch (err) {
    console.error("[chat/session]", err);
    return fail("Unable to start the chat right now. Please try again.", 500);
  }
}
