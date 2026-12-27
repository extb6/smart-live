import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { absolute: "Recoverly Agent" },
  description: "Recoverly live chat agent workspace — reply to visitors in real time and receive background alerts.",
  applicationName: "Recoverly Agent",
  manifest: "/api/chat/agent/manifest",
  robots: { index: false, follow: false, nocache: true },
  icons: {
    icon: [{ url: "/brand/recoverly-favicon.png", type: "image/png" }],
    shortcut: "/brand/recoverly-favicon.png",
    apple: [{ url: "/brand/recoverly-favicon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Recoverly Agent",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#03110f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-[100dvh] bg-[#03110f] text-slate-100 antialiased">{children}</div>;
}
