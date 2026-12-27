import { getAgentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/chat/api";
import { getVapidKeys } from "@/lib/chat/events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const keys = await getVapidKeys();
    if (!keys) return fail("Push notifications are not configured.", 500);
    return ok({ publicKey: keys.publicKey });
  } catch {
    return fail("Unable to prepare push notifications.", 500);
  }
}
