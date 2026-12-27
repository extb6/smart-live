import {
  BarChart3,
  Bot,
  Brain,
  CalendarClock,
  Coins,
  FileText,
  Globe2,
  KeyRound,
  Layers,
  LineChart,
  Lock,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type IconFeature = {
  icon: LucideIcon;
  title: string;
  body: string;
  color: string;
};

export const AI_FEATURES: IconFeature[] = [
  {
    icon: Brain,
    title: "Neural Processing",
    body: "Advanced machine learning algorithms process millions of data points per second to identify market opportunities with precision.",
    color: "text-vx-primary bg-vx-primary/15",
  },
  {
    icon: Zap,
    title: "Lightning Execution",
    body: "Execute trades in microseconds. Recoverly AI keeps you ahead with instant order execution across all markets.",
    color: "text-vx-accent bg-vx-accent/15",
  },
  {
    icon: RefreshCw,
    title: "Adaptive Strategies",
    body: "Recoverly AI learns from every trade, continuously optimizing strategies to adapt to changing market conditions in real-time.",
    color: "text-sky-400 bg-sky-400/15",
  },
  {
    icon: BarChart3,
    title: "Market Analysis",
    body: "24/7 monitoring of global markets including stocks, forex, crypto, and futures with comprehensive technical and fundamental analysis.",
    color: "text-emerald-400 bg-emerald-400/15",
  },
  {
    icon: ShieldCheck,
    title: "Risk Management",
    body: "Intelligent risk assessment protects your capital with automated stop-losses, position sizing, and portfolio diversification.",
    color: "text-rose-400 bg-rose-400/15",
  },
  {
    icon: Coins,
    title: "Passive Income",
    body: "Let Recoverly AI work for you. Generate consistent passive income returns through automated intelligent trading.",
    color: "text-amber-400 bg-amber-400/15",
  },
];

export const AI_STATS: [string, string][] = [
  ["99.7%", "Uptime Reliability"],
  ["0.003s", "Avg. Execution Time"],
  ["$2.5B+", "AI-Managed Assets"],
  ["500K+", "Active Users"],
];

export const FUTURES_POINTS: IconFeature[] = [
  {
    icon: TrendingUp,
    title: "Long Positions",
    body: "Recoverly AI identifies undervalued assets and opens long positions to profit from upward price movements.",
    color: "text-emerald-400 bg-emerald-400/15",
  },
  {
    icon: TrendingDown,
    title: "Short Positions",
    body: "During bearish conditions, Recoverly AI hedges your portfolio by opening short positions to capture downward moves.",
    color: "text-rose-400 bg-rose-400/15",
  },
  {
    icon: RefreshCw,
    title: "Automated Rebalancing",
    body: "The AI continuously rebalances positions to maintain optimal risk-reward ratios and maximize returns.",
    color: "text-vx-primary bg-vx-primary/15",
  },
  {
    icon: Coins,
    title: "Daily Returns",
    body: "Earn consistent daily returns deposited directly to your account, ranging from 2% to 10% based on your plan.",
    color: "text-vx-accent bg-vx-accent/15",
  },
];

export const BOT_POINTS: IconFeature[] = [
  {
    icon: Bot,
    title: "Recoverly Bot strategy engine",
    body: "Each Recoverly Bot runs a managed strategy that adapts to volatility and executes automatically, 24/7.",
    color: "text-vx-primary bg-vx-primary/15",
  },
  {
    icon: CalendarClock,
    title: "Scheduled earnings",
    body: "Earnings accrue continuously and are credited to your available balance on the bot's payout schedule.",
    color: "text-emerald-400 bg-emerald-400/15",
  },
  {
    icon: ShieldCheck,
    title: "Capital returned at cycle end",
    body: "Your allocated capital is returned automatically when the cycle completes — no manual claim required.",
    color: "text-amber-400 bg-amber-400/15",
  },
];

export type FallbackPlan = {
  sector: string;
  name: string;
  range: string;
  daily: string;
  duration: string;
  payouts: string;
  level: string;
};

export const FALLBACK_PLANS: FallbackPlan[] = [
  { sector: "Bonds", name: "Bonds Starter", range: "$100.00 – $999.00", daily: "1.2–2.4%", duration: "30 days", payouts: "Daily payouts", level: "Open to all" },
  { sector: "Commodities", name: "Commodities Starter", range: "$100.00 – $999.00", daily: "1.2–2.4%", duration: "30 days", payouts: "Daily payouts", level: "Open to all" },
  { sector: "Crypto Assets", name: "Crypto Assets Starter", range: "$100.00 – $999.00", daily: "1.2–2.4%", duration: "30 days", payouts: "Daily payouts", level: "Open to all" },
  { sector: "ETFs", name: "ETFs Starter", range: "$100.00 – $999.00", daily: "1.2–2.4%", duration: "30 days", payouts: "Daily payouts", level: "Open to all" },
];

export const PLAN_PERKS = ["Capital returned at cycle end", "Scheduled automatic payouts", "24/7 live support"];

export const BAR_HEIGHTS = [38, 62, 48, 74, 56, 86, 64, 92, 70, 80, 58, 88, 72, 96];

export const SECURITY_CHECKS = [
  "256-bit SSL / TLS Encryption",
  "KYC-gated trading & withdrawals",
  "Proof-backed deposit verification",
  "Signed HttpOnly JWT sessions",
  "Row-locked balance transactions",
  "GDPR-ready privacy controls",
];

export const RESOURCES: { icon: LucideIcon; title: string; body: string; href: string }[] = [
  { icon: ShieldCheck, title: "Security Architecture", body: "How sessions, identity checks and transaction safeguards protect your account.", href: "/security" },
  { icon: FileText, title: "Transparent Fee Schedule", body: "Trading fees, deposit rules, withdrawal limits and transfer charges in one view.", href: "/fees" },
  { icon: KeyRound, title: "Help & Support Center", body: "Answers to common questions and direct support tickets from your dashboard.", href: "/help" },
];

export const WHY_ICONS: LucideIcon[] = [Zap, ShieldCheck, BarChart3, Globe2, Lock, Layers];

export const INTRO_TRUST: { icon: LucideIcon; label: string }[] = [
  { icon: ShieldCheck, label: "Bank-grade encryption" },
  { icon: Zap, label: "Instant order execution" },
  { icon: Coins, label: "Transparent fee schedule" },
];

export const STEPS: { icon: LucideIcon; step: string; title: string; body: string }[] = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create your account",
    body: "Sign up in minutes, verify your email and complete the guided identity check.",
  },
  {
    icon: Wallet,
    step: "02",
    title: "Fund and choose a plan",
    body: "Deposit into your wallet and select the auto trading plan that matches your goals.",
  },
  {
    icon: LineChart,
    step: "03",
    title: "Track scheduled payouts",
    body: "Follow performance live in your dashboard while earnings credit on schedule.",
  },
];
