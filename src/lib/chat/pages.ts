export type ChatPageOption = {
  path: string;
  label: string;
  group: "Public website" | "User dashboard";
};

/** Pages offered in Admin → Live Chat → Pages & Display. Custom paths can be added too. */
export const CHAT_PAGES: ChatPageOption[] = [
  { path: "/", label: "Home", group: "Public website" },
  { path: "/markets", label: "Markets", group: "Public website" },
  { path: "/earn", label: "Earn overview", group: "Public website" },
  { path: "/staking", label: "Crypto staking", group: "Public website" },
  { path: "/mining", label: "Cloud mining", group: "Public website" },
  { path: "/calculator", label: "Income calculator", group: "Public website" },
  { path: "/convert", label: "Convert", group: "Public website" },
  { path: "/fees", label: "Fees", group: "Public website" },
  { path: "/security", label: "Security", group: "Public website" },
  { path: "/academy", label: "Academy", group: "Public website" },
  { path: "/plans", label: "Explore plans", group: "Public website" },
  { path: "/trade-sectors", label: "Trade sectors", group: "Public website" },
  { path: "/features", label: "Features", group: "Public website" },
  { path: "/blog", label: "Blog", group: "Public website" },
  { path: "/blog/*", label: "Blog articles", group: "Public website" },
  { path: "/faqs", label: "FAQs", group: "Public website" },
  { path: "/about", label: "About us", group: "Public website" },
  { path: "/contact", label: "Contact", group: "Public website" },
  { path: "/license", label: "License & regulation", group: "Public website" },
  { path: "/privacy-policy", label: "Privacy policy", group: "Public website" },
  { path: "/terms-and-conditions", label: "Terms & conditions", group: "Public website" },
  { path: "/risk-disclosure", label: "Risk disclosure", group: "Public website" },
  { path: "/login", label: "Sign in", group: "Public website" },
  { path: "/register", label: "Create account", group: "Public website" },
  { path: "/app", label: "Dashboard overview", group: "User dashboard" },
  { path: "/app/trade", label: "Trading terminal", group: "User dashboard" },
  { path: "/app/trade/futures", label: "Futures desk", group: "User dashboard" },
  { path: "/app/trade/margin", label: "Margin desk", group: "User dashboard" },
  { path: "/app/trade/forex", label: "Forex desk", group: "User dashboard" },
  { path: "/app/trade/bonds", label: "Bonds desk", group: "User dashboard" },
  { path: "/app/trade/etf", label: "ETF desk", group: "User dashboard" },
  { path: "/app/markets", label: "Live markets", group: "User dashboard" },
  { path: "/app/portfolio", label: "Trade portfolio", group: "User dashboard" },
  { path: "/app/portfolio/forex", label: "Forex terminal", group: "User dashboard" },
  { path: "/app/portfolio/margin", label: "Margin terminal", group: "User dashboard" },
  { path: "/app/portfolio/futures", label: "Futures terminal", group: "User dashboard" },
  { path: "/app/portfolio/history", label: "Portfolio history", group: "User dashboard" },
  { path: "/app/staking", label: "Staking", group: "User dashboard" },
  { path: "/app/mining", label: "Cloud mining", group: "User dashboard" },
  { path: "/app/calculator", label: "Income calculator", group: "User dashboard" },
  { path: "/app/bots", label: "Recoverly Bots", group: "User dashboard" },
  { path: "/app/plans", label: "Auto trading plans", group: "User dashboard" },
  { path: "/app/recovery", label: "Fund recovery", group: "User dashboard" },
  { path: "/app/ambassador", label: "Ambassador", group: "User dashboard" },
  { path: "/app/deposits", label: "Deposits", group: "User dashboard" },
  { path: "/app/withdrawals", label: "Withdrawals", group: "User dashboard" },
  { path: "/app/wallets", label: "Saved wallets", group: "User dashboard" },
  { path: "/app/transactions", label: "Transactions", group: "User dashboard" },
  { path: "/app/transfers", label: "Transfers", group: "User dashboard" },
  { path: "/app/referrals", label: "Referrals", group: "User dashboard" },
  { path: "/app/notifications", label: "Notifications", group: "User dashboard" },
  { path: "/app/settings", label: "Settings", group: "User dashboard" },
  { path: "/app/help", label: "Help & support", group: "User dashboard" },
];

export const CHAT_PAGE_PATHS = CHAT_PAGES.map((p) => p.path);

/** Routes that never show the visitor widget. */
export function isChatExcludedRoute(pathname: string): boolean {
  const path = (pathname || "/").split("?")[0];
  return (
    path === "/admin" ||
    path.startsWith("/admin/") ||
    path === "/agent" ||
    path.startsWith("/agent/") ||
    path === "/embed" ||
    path.startsWith("/embed/") ||
    path.startsWith("/api/")
  );
}

/** Match a concrete pathname against an admin-configured rule. Supports exact paths and trailing `/*`. */
export function chatPageMatches(pathname: string, rule: string): boolean {
  const path = (pathname || "/").split("?")[0].replace(/\/+$/, "") || "/";
  const cleanRule = (rule || "").trim().split("?")[0].replace(/\/+$/, "") || "/";
  if (!cleanRule) return false;
  if (cleanRule.endsWith("/*")) {
    const base = cleanRule.slice(0, -2) || "/";
    if (base === "/") return true;
    return path === base || path.startsWith(base + "/");
  }
  if (cleanRule === "/") return path === "/";
  return path === cleanRule || path.startsWith(cleanRule + "/");
}

export type WidgetVisibilityConfig = {
  enabled: boolean;
  showPublic: boolean;
  showApp: boolean;
  pagesMode: "all" | "include" | "exclude";
  pages: string[];
};

/** Decide whether the widget should mount on a given pathname. */
export function isChatVisibleOnPath(pathname: string, config: WidgetVisibilityConfig): boolean {
  if (!config.enabled) return false;
  if (isChatExcludedRoute(pathname)) return false;
  const path = (pathname || "/").split("?")[0] || "/";
  const isApp = path === "/app" || path.startsWith("/app/");
  if (isApp && !config.showApp) return false;
  if (!isApp && !config.showPublic) return false;
  if (config.pagesMode === "include") {
    return config.pages.some((rule) => chatPageMatches(path, rule));
  }
  if (config.pagesMode === "exclude") {
    return !config.pages.some((rule) => chatPageMatches(path, rule));
  }
  return true;
}
