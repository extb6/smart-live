import { getAgentUser } from "@/lib/auth";
import { fail, ok } from "@/lib/chat/api";
import { sendPushToUsers } from "@/lib/chat/events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getAgentUser();
  if (!user) return fail("Unauthorized", 401);
  try {
    const sent = await sendPushToUsers([user.id], {
      title: "Recoverly Agent notifications are on",
      body: "You'll be alerted here about new visitors, messages and agent requests — even in the background.",
      url: "/agent",
      tag: "test-notification",
    });
    return ok({ sent });
  } catch {
    return fail("Unable to send a test notification.", 500);
  }
}
