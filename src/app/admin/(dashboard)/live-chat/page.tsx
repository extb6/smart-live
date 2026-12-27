import { requireAdmin } from "@/lib/auth";
import { AdminLiveChat } from "@/components/chat/AdminLiveChat";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Live Chat",
};

export default async function AdminLiveChatPage() {
  const admin = await requireAdmin();
  return (
    <AdminLiveChat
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
