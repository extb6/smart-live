"use client";

import { useEffect } from "react";
import type { ChatWidgetBoot } from "@/lib/chat/settings";
import { LiveChatWidget } from "./LiveChatWidget";

const EMBED_CSS = `
html, body { background: transparent !important; overflow: hidden !important; }
html { color-scheme: light !important; }
body { min-height: 0 !important; }
.vx-preloader { display: none !important; }
`;

/**
 * Rendered inside the embed iframe on connected websites. It reuses the full visitor widget
 * (AI replies, translation, handoff, tracking) and talks to the loader script on the host page
 * through postMessage so the iframe can resize between the launcher and the open panel.
 */
export function EmbedChat({
  boot,
  siteKey,
  initialPage,
  initialTitle,
  initialReferrer,
}: {
  boot: ChatWidgetBoot | null;
  siteKey: string;
  initialPage: string;
  initialTitle: string;
  initialReferrer: string;
}) {
  const inactive = !boot || !boot.enabled;

  useEffect(() => {
    if (!inactive) return;
    try {
      window.parent?.postMessage({ source: "recoverly-chat", type: "unavailable" }, "*");
    } catch {
      /* ignore */
    }
  }, [inactive]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: EMBED_CSS }} />
      {boot && !inactive ? (
        <LiveChatWidget
          config={boot}
          embed={{ siteKey, initialPage, initialTitle, initialReferrer }}
        />
      ) : null}
    </>
  );
}
