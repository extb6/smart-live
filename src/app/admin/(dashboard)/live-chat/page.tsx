import { headers } from "next/headers";
import { requireAdmin } from "@/lib/auth";
import { AdminLiveChat } from "@/components/chat/AdminLiveChat";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Live Chat",
};

export default async function AdminLiveChatPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const admin = await requireAdmin();
  const { tab } = await searchParams;

  // Public origin of this deployment — used to build the embed snippet shown to admins.
  const hdrs = await headers();
  const proto = hdrs.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  const host = hdrs.get("x-forwarded-host")?.split(",")[0]?.trim() || hdrs.get("host") || "";
  const appUrl = host ? `${proto}://${host}` : "";

  return (
    <AdminLiveChat
      initialTab={tab || "inbox"}
      appUrl={appUrl}
      admin={{
        id: admin.id,
        name: admin.name,
        username: admin.username,
        email: admin.email,
        role: admin.role,
        avatarUrl: admin.avatar_url || "",
      }}
    />
  );
}
