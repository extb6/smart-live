"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { LiveChatConfig } from "@/lib/live-chat";

const DEFAULT_CONFIG: LiveChatConfig = {
  enabled: true,
  provider: "smartsupp",
  smartsuppKey: "a00ef1103359347c4d5dc5806dba49021896fae7",
  widgetCode: "",
  showPublic: true,
  showApp: true,
};

/**
 * Configurable live chat widget. Admins can supply a Smartsupp key or paste a
 * full custom widget embed code from Admin → Live Chat Widget.
 */
export function SmartsuppChat({ config = DEFAULT_CONFIG }: { config?: LiveChatConfig }) {
  const pathname = usePathname() || "";
  const isDashboard = pathname.startsWith("/app");
  const isAdmin = pathname.startsWith("/admin");
  const shouldRender =
    config.enabled &&
    !isAdmin &&
    (isDashboard ? config.showApp : config.showPublic);
  const [mounted, setMounted] = useState(false);
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
    document.body.classList.toggle("smartsupp-above-mobile-nav", shouldRender && isDashboard);
    document.body.classList.toggle("smartsupp-hidden", !shouldRender);
    return () => {
      document.body.classList.remove("smartsupp-above-mobile-nav", "smartsupp-hidden");
    };
  }, [shouldRender, isDashboard]);

  useEffect(() => {
    if (!shouldRender || !mounted || config.provider !== "custom" || !config.widgetCode) return;
    const host = hostRef.current;
    if (!host) return;
    const doc = new DOMParser().parseFromString(config.widgetCode, "text/html");
    const created: Node[] = [];
    const inject = (node: Node) => {
      host.appendChild(node);
      created.push(node);
    };
    for (const node of Array.from(doc.body.childNodes)) {
      if (node.nodeName === "SCRIPT") {
        const old = node as HTMLScriptElement;
        const s = document.createElement("script");
        for (const attr of Array.from(old.attributes)) s.setAttribute(attr.name, attr.value);
        if (old.src) {
          s.async = true;
          inject(s);
        } else if (old.textContent?.trim()) {
          try {
            // eslint-disable-next-line no-new-func
            new Function(old.textContent)();
          } catch {
            // Ignore malformed admin-supplied widget snippets.
          }
        }
      } else {
        inject(node.cloneNode(true));
      }
    }
    return () => {
      for (const node of created) node.parentNode?.removeChild(node);
    };
  }, [shouldRender, mounted, config.provider, config.widgetCode]);

  if (!shouldRender) return null;

  if (config.provider === "custom") {
    return <div ref={hostRef} id="recoverly-live-chat" aria-hidden="true" />;
  }

  return (
    <Script id="smartsupp-live-chat" strategy="afterInteractive">
      {`
        var _smartsupp = _smartsupp || {};
        _smartsupp.key = '${config.smartsuppKey.replace(/[^A-Za-z0-9]/g, "")}';
        window.smartsupp||(function(d) {
          var s,c,o=smartsupp=function(){ o._.push(arguments)};o._=[];
          s=d.getElementsByTagName('script')[0];c=d.createElement('script');
          c.type='text/javascript';c.charset='utf-8';c.async=true;
          c.src='https://www.smartsuppchat.com/loader.js?';s.parentNode.insertBefore(c,s);
        })(document);
      `}
    </Script>
  );
}
