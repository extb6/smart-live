import { requireAgent } from "@/lib/auth";
import { AgentApp } from "@/components/chat/AgentApp";

export const dynamic = "force-dynamic";

export default async function AgentPage() {
  const user = await requireAgent();
  return (
    <AgentApp
      initialUser={{
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatar_url || "",
      }}
    />
  );
}
