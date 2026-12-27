import type { Metadata } from "next";
import { EmbedChat } from "@/components/chat/EmbedChat";
import { getChatSettings, toWidgetBoot } from "@/lib/chat/settings";
import { getActiveSiteByKey } from "@/lib/chat/sites";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chat",
  robots: { index: false, follow: false },
};

function clean(value: string | string[] | undefined, max: number): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" ? raw.slice(0, max) : "";
}

/**
 * Public embed document loaded inside the iframe created by /embed.js on connected websites.
 * Only active connected sites with a valid key get a working widget; anything else renders
 * nothing and tells the loader to remove the iframe.
 */
export default async function EmbedPage({
  params,
  searchParams,
}: {
  params: Promise<{ key: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { key } = await params;
  const sp = await searchParams;

  const site = await getActiveSiteByKey(key).catch(() => null);
  const settings = site ? await getChatSettings().catch(() => null) : null;
  const boot = site && settings && settings.enabled ? toWidgetBoot(settings) : null;

  return (
    <EmbedChat
      boot={boot}
      siteKey={site?.site_key || ""}
      initialPage={clean(sp.page, 500) || "/"}
      initialTitle={clean(sp.title, 200)}
      initialReferrer={clean(sp.referrer, 500)}
    />
  );
}
