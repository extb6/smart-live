import { NextResponse } from "next/server";

export const runtime = "nodejs";

/** Web app manifest for the installable Recoverly Agent app. */
export async function GET() {
  return NextResponse.json(
    {
      name: "Recoverly Agent — Live Chat",
      short_name: "Recoverly Agent",
      description: "Monitor Recoverly.live visitors and reply to live chats in real time — with push notifications.",
      id: "/agent",
      start_url: "/agent",
      scope: "/",
      display: "standalone",
      display_override: ["standalone", "minimal-ui"],
      orientation: "any",
      background_color: "#03110f",
      theme_color: "#03110f",
      categories: ["business", "productivity"],
      icons: [
        { src: "/brand/recoverly-favicon.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/brand/recoverly-favicon.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "/brand/recoverly-mark.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
      shortcuts: [
        { name: "Chats", short_name: "Chats", url: "/agent?tab=chats", icons: [{ src: "/brand/recoverly-favicon.png", sizes: "192x192" }] },
        { name: "Visitors", short_name: "Visitors", url: "/agent?tab=visitors", icons: [{ src: "/brand/recoverly-favicon.png", sizes: "192x192" }] },
        { name: "Alerts", short_name: "Alerts", url: "/agent?tab=alerts", icons: [{ src: "/brand/recoverly-favicon.png", sizes: "192x192" }] },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } },
  );
}
