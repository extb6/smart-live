export type KbLink = { label: string; href: string };

export type KbEntry = {
  id: string;
  category: string;
  title: string;
  question: string;
  keywords: string[];
  answer: string;
  links?: KbLink[];
  quickReplies?: string[];
  priority?: number;
  /** Visitor-facing topics are public; agent-only entries are never offered to visitors. */
  audience?: "visitor" | "agent";
};

/**
 * Curated public knowledge base for Recoverly.live.
 * Only customer-facing information lives here. Internal admin tooling, back-office
 * workflows and staff-only screens are intentionally excluded so the AI can never
 * describe how the admin side of the platform works.
 */
export const PUBLIC_KNOWLEDGE_BASE: KbEntry[] = [
  {
    id: "about-company",
    category: "Company",
    title: "About Recoverly",
    question: "What is Recoverly and what do you offer?",
    keywords: ["recoverly", "about", "company", "who are you", "what do you do", "platform", "exchange", "ecosystem", "legit", "trust"],
    answer:
      "{company} is an all-in-one digital trading and investing platform. You can trade crypto, stocks, ETFs, forex, bonds, commodities and futures from one account, follow managed Auto Trading Plans, use Recoverly Bots, stake crypto, run cloud mining contracts and earn through referrals. Every account also includes a secure wallet, KYC verification and 24/7 support. Trading involves risk and returns are never guaranteed.",
    links: [
      { label: "About Recoverly", href: "/about" },
      { label: "Explore features", href: "/features" },
      { label: "View plans", href: "/plans" },
    ],
    quickReplies: ["How do I create an account?", "Explore investment plans", "Is Recoverly regulated?"],
    priority: 2,
  },
  {
    id: "contact-support",
    category: "Support",
    title: "Contact support",
    question: "How can I contact support?",
    keywords: ["contact", "support", "email", "phone", "help", "talk", "agent", "human", "representative", "customer service", "reach you"],
    answer:
      "I'm here 24/7 to help with anything you need. For account-specific matters you can also reach our support team at {support_email}, or open a ticket from Help & Support in your dashboard. If you'd prefer to speak with a person right now, just say “talk to a human agent” and I'll connect you.",
    links: [
      { label: "Contact page", href: "/contact" },
      { label: "Help & Support", href: "/app/help" },
      { label: "FAQs", href: "/faqs" },
    ],
    quickReplies: ["Talk to a human agent", "How do I open a support ticket?"],
    priority: 2,
  },
  {
    id: "license-regulation",
    category: "Company",
    title: "License & regulation",
    question: "Is Recoverly regulated and safe?",
    keywords: ["license", "regulated", "regulation", "legal", "registration", "registered", "compliance", "safe", "scam", "legit", "trust", "security"],
    answer:
      "{company} operates with a strong compliance framework: encrypted traffic, segregated client funds, cold storage for digital assets and regular third-party audits. Our operating entities hold broker-dealer, money transmitter and investment adviser registrations. You can read the full details on our License & Regulation page, and verified clients can request certificates from {support_email}.",
    links: [
      { label: "License & Regulation", href: "/license" },
      { label: "Security overview", href: "/security" },
      { label: "Terms & Conditions", href: "/terms-and-conditions" },
    ],
    priority: 2,
  },
  {
    id: "create-account",
    category: "Account",
    title: "Create an account",
    question: "How do I open a Recoverly account?",
    keywords: ["register", "sign up", "signup", "create account", "open account", "new account", "join", "get started", "registration"],
    answer:
      "Getting started takes about a minute. Tap “Create account”, enter your name, username, email and a password of at least 8 characters — you can also add a referral code if a friend invited you. After registering you'll be taken straight to your dashboard, where you can verify your email, complete KYC and make your first deposit.",
    links: [
      { label: "Create free account", href: "/register" },
      { label: "Sign in", href: "/login" },
    ],
    quickReplies: ["Why verify my email?", "How do I complete KYC?", "How do I deposit?"],
    priority: 2,
  },
  {
    id: "login-problems",
    category: "Account",
    title: "Can't sign in",
    question: "I can't log in to my account",
    keywords: ["login", "log in", "sign in", "can't login", "cannot login", "password wrong", "invalid credentials", "locked out", "account access"],
    answer:
      "Let's get you back in. First check that you're using the same email address you registered with and that caps lock is off. If you're signed in on another device, you can change your password from Settings → Security. If you're locked out completely, tell me what message you see and I'll connect you with a specialist who can help you regain access securely.",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Security settings", href: "/app/settings?tab=security" },
    ],
    quickReplies: ["Reset my password", "My account is suspended", "Talk to a human agent"],
    priority: 2,
  },
  {
    id: "forgot-password",
    category: "Account",
    title: "Reset your password",
    question: "How do I reset my password?",
    keywords: ["forgot password", "reset password", "change password", "new password", "password reset", "lost password"],
    answer:
      "If you're signed in, open Settings → Security to set a new password — you'll confirm your current one and the change takes effect immediately. If you've forgotten your password and can't sign in, our support team can verify your identity and help you regain access securely; just say “talk to a human agent” and I'll connect you.",
    links: [
      { label: "Security settings", href: "/app/settings?tab=security" },
      { label: "Sign in", href: "/login" },
    ],
    priority: 2,
  },
  {
    id: "email-verification",
    category: "Account",
    title: "Verify your email",
    question: "Why do I need to verify my email?",
    keywords: ["verify email", "email verification", "verification link", "didn't get email", "no email", "confirm email", "email not received"],
    answer:
      "Email verification confirms the address on your account so we can send secure login alerts, receipts and payout notices. After registering, open the verification email and tap the button inside. If it hasn't arrived, check spam/promotions, make sure your address is spelled correctly, and request a new link from the verification page.",
    links: [
      { label: "Verify email", href: "/verify-email" },
      { label: "Settings", href: "/app/settings?tab=profile" },
    ],
    priority: 1,
  },
  {
    id: "kyc-overview",
    category: "Verification",
    title: "KYC verification",
    question: "What is KYC and why is it required?",
    keywords: ["kyc", "verify identity", "identity", "verification", "id", "document", "selfie", "passport", "unverified", "why kyc"],
    answer:
      "KYC (Know Your Customer) is a one-time identity check that protects your account and unlocks features like trading, withdrawals, plans and the Ambassador programme. You'll need a government-issued photo ID and a selfie. Most reviews are completed within 24 hours. You can start or check your status from Settings → Profile & KYC.",
    links: [
      { label: "Profile & KYC", href: "/app/settings?tab=profile" },
      { label: "Security overview", href: "/security" },
    ],
    quickReplies: ["How do I submit KYC?", "My KYC was rejected"],
    priority: 2,
  },
  {
    id: "kyc-submit",
    category: "Verification",
    title: "Submit KYC documents",
    question: "How do I submit my KYC documents?",
    keywords: ["submit kyc", "upload id", "kyc documents", "start kyc", "verify my account", "kyc steps"],
    answer:
      "Go to Settings → Profile & KYC, choose Verify identity and fill in your legal name, country, document type and document number. Upload a clear photo of your ID and a selfie, then submit. Make sure the document is valid, unexpired and all four corners are visible — that helps avoid delays. You'll be notified as soon as the review is complete.",
    links: [
      { label: "Start KYC", href: "/app/settings?tab=profile" },
      { label: "Help & Support", href: "/app/help" },
    ],
    priority: 1,
  },
  {
    id: "kyc-rejected",
    category: "Verification",
    title: "KYC pending or rejected",
    question: "My KYC is pending or was declined",
    keywords: ["kyc pending", "kyc rejected", "kyc declined", "kyc failed", "verification pending", "verification failed", "kyc status"],
    answer:
      "Pending reviews are usually completed within 24 hours. If your submission was declined, the most common reasons are blurry photos, an expired document, a name mismatch or glare covering part of the ID. You can submit a fresh, clear set of documents from Settings → Profile & KYC. If the reason isn't clear, share your reference with me and I'll connect you to a specialist who can take a closer look.",
    links: [{ label: "Profile & KYC", href: "/app/settings?tab=profile" }],
    quickReplies: ["Talk to a human agent"],
    priority: 2,
  },
  {
    id: "deposit-how",
    category: "Deposits",
    title: "How to deposit funds",
    question: "How do I deposit money into my account?",
    keywords: ["deposit", "fund account", "add money", "add funds", "top up", "payment", "how to deposit", "funding"],
    answer:
      "Open Deposits from your dashboard, choose a deposit method, enter the amount and follow the payment instructions shown. If the method requires a transfer receipt, upload your proof of payment before submitting. Deposits are reviewed and credited once confirmed — the minimum is {deposit_min} and the standard fee is {deposit_fee}%. You can track every deposit and its status on the Deposits page.",
    links: [
      { label: "Make a deposit", href: "/app/deposits" },
      { label: "Deposit history", href: "/app/transactions" },
    ],
    quickReplies: ["Which deposit methods are available?", "My deposit is still pending"],
    priority: 3,
  },
  {
    id: "deposit-methods",
    category: "Deposits",
    title: "Deposit methods",
    question: "Which payment methods can I use?",
    keywords: ["deposit methods", "payment methods", "crypto deposit", "bank transfer", "usdt", "btc", "eth", "network", "trc20", "erc20", "deposit option"],
    answer:
      "Available deposit methods are listed on the Deposits page, including crypto networks and bank options. Each method shows its network, address or bank details, minimum amount, fee and instructions before you confirm. Please send only the asset and network shown for that method — using a different network can delay or lose funds.",
    links: [{ label: "View deposit methods", href: "/app/deposits" }],
    priority: 2,
  },
  {
    id: "deposit-pending",
    category: "Deposits",
    title: "Deposit pending or not credited",
    question: "My deposit is pending or hasn't arrived",
    keywords: ["deposit pending", "deposit not credited", "deposit missing", "deposit delayed", "not received deposit", "deposit stuck", "deposit under review"],
    answer:
      "I understand how worrying a pending deposit is — let's look into it. Deposits are credited after the transfer is confirmed and, for manual methods, after the payment proof is reviewed. First check the Deposits page for the status and reference, and confirm on the blockchain or your bank that the transaction completed. If everything looks correct and it's still pending, tell me the deposit reference and I'll bring in a specialist to check it for you.",
    links: [
      { label: "Check deposit status", href: "/app/deposits" },
      { label: "Transaction history", href: "/app/transactions" },
    ],
    quickReplies: ["Upload my payment proof", "Talk to a human agent"],
    priority: 3,
  },
  {
    id: "deposit-wrong-network",
    category: "Deposits",
    title: "Sent funds on the wrong network or wrong address",
    question: "I sent crypto to the wrong address or network",
    keywords: ["wrong address", "wrong network", "sent to wrong", "lost deposit", "missing crypto", "wrong chain", "mistake deposit"],
    answer:
      "Please don't send anything else yet. Transactions sent to the wrong address or on the wrong network are often irreversible, but our specialists can check whether the funds can be traced or recovered. Gather the transaction hash, the amount, the asset and the network you used, and tell me when it happened — I'll connect you with a human specialist right away.",
    links: [{ label: "Deposits", href: "/app/deposits" }],
    quickReplies: ["Talk to a human agent"],
    priority: 3,
  },
  {
    id: "withdrawal-how",
    category: "Withdrawals",
    title: "How to withdraw funds",
    question: "How do I withdraw my money?",
    keywords: ["withdraw", "withdrawal", "cash out", "payout", "take out money", "how to withdraw", "send to wallet", "bank payout"],
    answer:
      "Open Withdrawals from your dashboard, choose a payout method, enter the amount and your destination details, then submit. The minimum withdrawal is {withdraw_min} with a standard fee of {withdraw_fee}%. Withdrawals require a verified identity (KYC) and are reviewed before payout; you can follow the status and history on the Withdrawals page. For extra safety you can save your wallet addresses in advance under Saved Wallets.",
    links: [
      { label: "Request a withdrawal", href: "/app/withdrawals" },
      { label: "Saved wallets", href: "/app/wallets" },
      { label: "Withdrawal history", href: "/app/transactions" },
    ],
    quickReplies: ["Why is my withdrawal pending?", "Which withdrawal methods are available?"],
    priority: 3,
  },
  {
    id: "withdrawal-methods",
    category: "Withdrawals",
    title: "Withdrawal methods & fees",
    question: "Which withdrawal methods and fees are available?",
    keywords: ["withdrawal methods", "withdraw fee", "payout method", "bank withdrawal", "crypto withdrawal", "withdraw minimum", "withdrawal limit"],
    answer:
      "The Withdrawals page lists every available payout method, including crypto networks and bank options, with its minimum, fee and processing details. The standard minimum is {withdraw_min} and the standard fee is {withdraw_fee}%; a specific method may show its own limits. Choose the method that matches your destination account or wallet before submitting.",
    links: [{ label: "View withdrawal methods", href: "/app/withdrawals" }],
    priority: 1,
  },
  {
    id: "withdrawal-pending",
    category: "Withdrawals",
    title: "Withdrawal pending",
    question: "Why is my withdrawal still pending?",
    keywords: ["withdrawal pending", "withdrawal processing", "withdraw delayed", "withdrawal not received", "withdrawal stuck", "payout pending", "still waiting withdrawal"],
    answer:
      "Withdrawals are reviewed for security before payout, so a short pending period is normal — especially for first-time or large withdrawals. Check the Withdrawals page for the current status and make sure your KYC is verified and your payout details are correct. If it has been pending longer than expected, share the reference with me and I'll have a specialist review it right away.",
    links: [
      { label: "Withdrawal status", href: "/app/withdrawals" },
      { label: "Profile & KYC", href: "/app/settings?tab=profile" },
    ],
    quickReplies: ["Talk to a human agent"],
    priority: 3,
  },
  {
    id: "saved-wallets",
    category: "Withdrawals",
    title: "Saved wallets",
    question: "How do saved wallets work?",
    keywords: ["saved wallet", "wallet address", "save address", "whitelist", "address book", "withdrawal wallet"],
    answer:
      "Saved Wallets let you store your preferred payout addresses by asset and network so future withdrawals are faster and less error-prone. Add a label, coin, network and address from Saved Wallets, mark one as default if you like, and pick it when you withdraw. Always double-check the network matches the destination wallet.",
    links: [{ label: "Saved Wallets", href: "/app/wallets" }],
    priority: 1,
  },
  {
    id: "internal-transfers",
    category: "Wallet",
    title: "Transfer to another Recoverly member",
    question: "How do internal transfers work?",
    keywords: ["transfer", "send to user", "internal transfer", "send money to friend", "p2p", "member transfer", "transfer fee"],
    answer:
      "You can send funds instantly to another Recoverly member from Transfers. Enter their email or username, the amount and an optional note. A transfer fee of {transfer_fee}% (minimum {transfer_min}) applies and both of you receive a notification. Internal transfers are available between active accounts once you're verified, subject to daily limits.",
    links: [{ label: "Make a transfer", href: "/app/transfers" }],
    priority: 1,
  },
  {
    id: "fees-overview",
    category: "Fees",
    title: "Fees overview",
    question: "What fees does Recoverly charge?",
    keywords: ["fees", "charges", "commission", "cost", "how much fee", "pricing", "fee schedule", "spread"],
    answer:
      "Our fees are transparent and always shown before you confirm a transaction. Standard rates: deposits {deposit_fee}%, withdrawals {withdraw_fee}%, internal transfers {transfer_fee}%, and trading positions {trade_fee}% of notional per side. Individual plans, staking pools and recovery services show their own terms on the relevant page.",
    links: [
      { label: "Fees page", href: "/fees" },
      { label: "Deposit methods", href: "/app/deposits" },
      { label: "Withdrawal methods", href: "/app/withdrawals" },
    ],
    priority: 2,
  },
  {
    id: "plans-overview",
    category: "Plans",
    title: "Auto Trading Plans",
    question: "What are Auto Trading Plans?",
    keywords: ["plans", "auto trading", "investment plan", "managed plan", "returns", "daily return", "profit", "earn", "passive income", "portfolio", "how plans work"],
    answer:
      "Auto Trading Plans are managed allocations across trade sectors such as Fixed Income, Real Estate, Crypto Assets, Stocks, ETFs, Forex and more. Each plan shows its daily return band, cycle length, payout schedule, amount range and required loyalty level before you commit. Earnings are credited on schedule and your original capital returns when the cycle completes. Returns are variable and not guaranteed — never invest more than you can afford to lose.",
    links: [
      { label: "Explore all plans", href: "/plans" },
      { label: "Trade sectors", href: "/trade-sectors" },
      { label: "Open plan dashboard", href: "/app/plans" },
    ],
    quickReplies: ["Which plan suits my budget?", "How are plan profits paid?", "Activate a plan"],
    priority: 3,
  },
  {
    id: "plans-activate",
    category: "Plans",
    title: "Activate a plan",
    question: "How do I activate a plan?",
    keywords: ["activate plan", "start plan", "invest", "buy plan", "subscribe", "join plan", "open plan", "fund plan"],
    answer:
      "Choose a plan on the Explore Plans page, then open it in your dashboard. Enter the amount within the plan's range, review the cycle and expected payout schedule, and confirm. The allocation is taken from your available balance and starts earning from activation. If a plan shows a lock icon, you'll need the required loyalty level first.",
    links: [
      { label: "Explore plans", href: "/plans" },
      { label: "Activate in dashboard", href: "/app/plans" },
      { label: "Loyalty levels", href: "/app/referrals" },
    ],
    priority: 2,
  },
  {
    id: "plan-payouts",
    category: "Plans",
    title: "How plan payouts work",
    question: "When and how are plan profits paid?",
    keywords: ["plan payout", "plan profit", "when paid", "daily payout", "weekly payout", "monthly payout", "earnings", "profit credited", "payout schedule"],
    answer:
      "Each plan states its payout frequency — daily, weekly or monthly. Profits accrue automatically and are credited to your available balance on that schedule; you can see each payout in your transaction history and on the plan card. Your original capital is returned to your balance when the plan cycle ends.",
    links: [
      { label: "My plans", href: "/app/plans" },
      { label: "Transactions", href: "/app/transactions" },
    ],
    priority: 2,
  },
  {
    id: "plan-capital-return",
    category: "Plans",
    title: "Capital return & early exit",
    question: "When do I get my capital back? Can I withdraw early?",
    keywords: ["capital back", "capital return", "early withdrawal plan", "cancel plan", "close plan", "locked funds", "plan ended", "maturity", "cycle end"],
    answer:
      "Your allocated capital is returned in full to your available balance when the plan cycle completes, and any earned profits remain yours. Active plan allocations are locked for the cycle, so they can't be withdrawn early — that's why it's best to allocate only what you can leave invested for the full term. You can keep the rest of your balance liquid for other opportunities.",
    links: [{ label: "My plans", href: "/app/plans" }],
    priority: 2,
  },
  {
    id: "loyalty-levels",
    category: "Plans",
    title: "Loyalty levels",
    question: "How do loyalty levels and unlocks work?",
    keywords: ["loyalty", "level", "unlock", "tier", "mission", "rank", "level up", "locked plan", "requires level"],
    answer:
      "Loyalty levels reward your activity. You level up by activating plans, completing missions and growing your referral network, and each level can unlock higher-tier sectors, bigger bonuses and premium plans. Open Referrals to see your current level, the mission board and exactly what you need for the next tier.",
    links: [
      { label: "Referrals & levels", href: "/app/referrals" },
      { label: "Explore plans", href: "/plans" },
    ],
    priority: 1,
  },
  {
    id: "bots-overview",
    category: "Bots",
    title: "Recoverly Bots",
    question: "What are Recoverly Bots?",
    keywords: ["bots", "recoverly bot", "ai bot", "trading bot", "nova", "pulse", "apex", "automated trading", "managed strategy"],
    answer:
      "Recoverly Bots are managed strategies that work for you around the clock. Each bot has its own daily return band, cycle length, capital range and risk profile — for example Nova focuses on lower-risk momentum, Pulse on balanced swings and Apex on higher-conviction strategies. You can compare them and activate one from the Recoverly Bots page in your dashboard.",
    links: [
      { label: "Explore Recoverly Bots", href: "/app/bots" },
      { label: "How bots work", href: "/features" },
    ],
    priority: 2,
  },
  {
    id: "bots-activate",
    category: "Bots",
    title: "Activate or manage a bot",
    question: "How do I start a bot and how are profits credited?",
    keywords: ["activate bot", "start bot", "bot profit", "bot payout", "bot cycle", "stop bot", "bot balance"],
    answer:
      "Open Recoverly Bots, pick the strategy that fits your goals, enter an amount within its range and confirm activation. Profits accrue automatically in 24-hour cycles and appear in your bot history and balance; at the end of the cycle your capital returns. Bot performance is not guaranteed, so choose a strategy that matches your risk comfort.",
    links: [{ label: "Recoverly Bots", href: "/app/bots" }],
    priority: 1,
  },
  {
    id: "trading-terminal",
    category: "Trading",
    title: "Trading terminal",
    question: "How do I trade on Recoverly?",
    keywords: ["trade", "trading", "terminal", "buy", "sell", "long", "short", "open position", "market order", "leverage", "chart"],
    answer:
      "Open the Trading Terminal from your dashboard, pick a market and choose Long if you expect the price to rise or Short if you expect it to fall. Enter your margin and leverage, review the notional value, fee and liquidation price on the ticket, then confirm. Your position is marked to market in real time, and you can close it whenever you like. Leveraged trading carries significant risk.",
    links: [
      { label: "Open trading terminal", href: "/app/trade" },
      { label: "Live markets", href: "/markets" },
      { label: "Risk Disclosure", href: "/risk-disclosure" },
    ],
    quickReplies: ["How does leverage work?", "What is liquidation?", "Trade fees"],
    priority: 3,
  },
  {
    id: "leverage-margin",
    category: "Trading",
    title: "Leverage & margin",
    question: "How does leverage and margin work?",
    keywords: ["leverage", "margin", "notional", "collateral", "how much leverage", "max leverage", "borrow", "amplify"],
    answer:
      "Leverage lets you control a larger position with less capital — the margin is the amount set aside as collateral. For example, 10× leverage turns {trade_min_margin} of margin into a position worth ten times that. Leverage caps depend on the market: up to 3× for bonds, 5× for stocks and ETFs, 10× for major crypto and up to 30× for forex. Higher leverage magnifies both profits and losses, so size positions carefully.",
    links: [
      { label: "Open trading terminal", href: "/app/trade" },
      { label: "Risk Disclosure", href: "/risk-disclosure" },
    ],
    priority: 2,
  },
  {
    id: "liquidation",
    category: "Trading",
    title: "Liquidation",
    question: "What is liquidation and how is the price calculated?",
    keywords: ["liquidation", "liquidated", "margin call", "stop out", "lost margin", "liquidation price"],
    answer:
      "If a position moves against you until its loss reaches 100% of the margin set aside, it is liquidated automatically and closed. For a long, the approximate liquidation price is entry × (1 − 1/leverage); for a short it's entry × (1 + 1/leverage), before fees. The ticket shows your liquidation price before you open a trade, which helps you choose safer leverage.",
    links: [
      { label: "Open trading terminal", href: "/app/trade" },
      { label: "Risk Disclosure", href: "/risk-disclosure" },
    ],
    priority: 2,
  },
  {
    id: "close-positions-pnl",
    category: "Trading",
    title: "Closing positions & P&L",
    question: "How is my profit or loss calculated when I close?",
    keywords: ["close position", "close trade", "profit loss", "pnl", "p&l", "take profit", "close all", "realized", "settlement"],
    answer:
      "You can close a single position or all open positions from the terminal or portfolio. Realised P&L is calculated from the difference between entry and exit price multiplied by quantity (reversed for shorts), minus fees, and settles instantly back into your available balance. Open positions also show live unrealised P&L so you always know where you stand.",
    links: [
      { label: "Trading terminal", href: "/app/trade" },
      { label: "Portfolio", href: "/app/portfolio" },
    ],
    priority: 1,
  },
  {
    id: "trade-fees",
    category: "Trading",
    title: "Trading fees",
    question: "What fees are charged on trades?",
    keywords: ["trade fee", "trading fee", "position fee", "commission trade", "fee per trade", "open fee", "close fee"],
    answer:
      "A position fee of {trade_fee}% of the notional value is applied per side, and it's always displayed on the order ticket before you confirm. The minimum margin to open a position is {trade_min_margin}. Portfolio trades show their own fee on the order ticket, so there are no hidden costs.",
    links: [
      { label: "Fees page", href: "/fees" },
      { label: "Open trading terminal", href: "/app/trade" },
    ],
    priority: 1,
  },
  {
    id: "trade-portfolio",
    category: "Trading",
    title: "Trade Portfolio terminals",
    question: "What is the Trade Portfolio?",
    keywords: ["trade portfolio", "portfolio terminal", "forex terminal", "margin terminal", "futures terminal", "managed trade", "trade duration", "paused trade"],
    answer:
      "Trade Portfolio gives you three dedicated managed terminals — Forex, Margin and Futures. You choose a trade type, stake, direction and duration, and the trade runs for that period before settling automatically with your profit and capital credited (less the platform fee shown on the ticket). You can follow every trade, pause an active trade and review your history from Trade Portfolio.",
    links: [
      { label: "Trade Portfolio", href: "/app/portfolio" },
      { label: "Forex terminal", href: "/app/portfolio/forex" },
      { label: "Margin terminal", href: "/app/portfolio/margin" },
      { label: "Futures terminal", href: "/app/portfolio/futures" },
    ],
    priority: 2,
  },
  {
    id: "forex-desk",
    category: "Trading",
    title: "Forex trading",
    question: "How does forex trading work on Recoverly?",
    keywords: ["forex", "currency", "currency pair", "eurusd", "gbpusd", "pip", "fx", "forex desk"],
    answer:
      "Forex lets you trade major currency pairs such as EUR/USD, GBP/USD and USD/JPY with pip-precision pricing and leverage up to 30×. Use the Forex Desk in your dashboard for live charts and direct positions, or the Forex Terminal in Trade Portfolio for managed-duration trades. Currency markets move quickly with leverage, so always check your margin and risk.",
    links: [
      { label: "Forex desk", href: "/app/trade/forex" },
      { label: "Forex terminal", href: "/app/portfolio/forex" },
      { label: "Forex feature guide", href: "/features/forex-trading" },
    ],
    priority: 1,
  },
  {
    id: "margin-desk",
    category: "Trading",
    title: "Margin trading",
    question: "How does margin trading work?",
    keywords: ["margin desk", "margin trading", "margin terminal", "borrowed funds", "margin trade"],
    answer:
      "Margin trading lets you borrow against your balance to amplify exposure across stocks, crypto, forex and commodities. Use the Margin Desk for direct long or short positions, or the Margin Terminal for managed-duration trades. Leverage increases both potential profit and potential loss, and a position can be liquidated if losses reach its margin.",
    links: [
      { label: "Margin desk", href: "/app/trade/margin" },
      { label: "Margin terminal", href: "/app/portfolio/margin" },
      { label: "Margin trading guide", href: "/features/margin-trading" },
    ],
    priority: 1,
  },
  {
    id: "futures-desk",
    category: "Trading",
    title: "Futures trading",
    question: "How does futures trading work?",
    keywords: ["futures", "futures desk", "futures terminal", "contract", "index futures", "oil futures", "gold futures"],
    answer:
      "Futures trading lets you take a leveraged view on contracts such as equity indices, crude oil, gold and long bonds without owning the underlying asset. Open the Futures Desk for live charts and direct positions, or use the Futures Terminal in Trade Portfolio to choose a stake, direction and duration. Check contract specs and margin requirements on the ticket before confirming.",
    links: [
      { label: "Futures desk", href: "/app/trade/futures" },
      { label: "Futures terminal", href: "/app/portfolio/futures" },
      { label: "Futures trading guide", href: "/features/futures-trading" },
    ],
    priority: 1,
  },
  {
    id: "staking",
    category: "Earn",
    title: "Crypto staking",
    question: "How does crypto staking work?",
    keywords: ["staking", "stake", "apy", "apr", "staking pool", "lock", "earn crypto", "flexible vault", "validator"],
    answer:
      "Crypto Staking lets you lock supported coins in a staking pool and earn a fixed daily rate over the pool's term. Each pool shows its APR, daily rate, minimum and maximum amount and lock period — for example the USDT Flexible Vault has no lock, while Bitcoin, Ethereum and Solana pools have fixed terms. Rewards accrue automatically and your capital is returned when the term ends.",
    links: [
      { label: "Staking dashboard", href: "/app/staking" },
      { label: "Staking overview", href: "/staking" },
    ],
    priority: 2,
  },
  {
    id: "mining",
    category: "Earn",
    title: "Cloud mining",
    question: "How does cloud mining work?",
    keywords: ["mining", "cloud mining", "hashrate", "mining contract", "bitcoin mining", "btc hash", "mining plan"],
    answer:
      "Cloud Mining lets you rent virtual mining power without owning hardware. Choose a contract such as BTC Hash Starter, BTC Hash Pro, Litecube Cloud Rig or DogeHash Turbo; each shows its hashrate, daily rate, contract duration and amount range. Earnings accrue automatically and your capital is returned at the end of the contract term.",
    links: [
      { label: "Cloud mining dashboard", href: "/app/mining" },
      { label: "Mining overview", href: "/mining" },
    ],
    priority: 2,
  },
  {
    id: "income-calculator",
    category: "Earn",
    title: "Income calculator",
    question: "How can I estimate my potential earnings?",
    keywords: ["calculator", "estimate", "projection", "how much can i earn", "income calculator", "return calculator", "simulate"],
    answer:
      "Our Income Calculator lets you enter an amount and choose a plan or rate to see an illustrative daily, weekly and total projection before you invest. It's a handy way to compare options, but remember projections are estimates, not guarantees — actual returns depend on the plan and market conditions.",
    links: [
      { label: "Income calculator", href: "/calculator" },
      { label: "Dashboard calculator", href: "/app/calculator" },
    ],
    priority: 1,
  },
  {
    id: "convert",
    category: "Earn",
    title: "Convert assets",
    question: "How does the convert tool work?",
    keywords: ["convert", "exchange currency", "swap", "exchange rate", "convert crypto", "converter"],
    answer:
      "The Convert page gives you an instant estimate for swapping between supported assets and currencies using live reference rates. Enter the amount and the two assets to see the estimated conversion before you proceed. Rates update with the market, so the final value can differ slightly at execution.",
    links: [{ label: "Convert", href: "/convert" }],
    priority: 1,
  },
  {
    id: "markets",
    category: "Trading",
    title: "Markets & instruments",
    question: "Which markets can I trade?",
    keywords: ["markets", "instruments", "symbols", "what can i trade", "stocks", "etfs", "bonds", "commodities", "gold", "oil", "available assets"],
    answer:
      "Recoverly covers 40+ instruments across stocks, ETFs, bonds, commodities, crypto, forex and futures — from NVDA, AAPL and SPY to BTC/USD, gold, crude oil, EUR/USD and index futures. Browse the Markets board to filter by asset class, view live charts and see key statistics for each instrument.",
    links: [
      { label: "Markets board", href: "/markets" },
      { label: "Features", href: "/features" },
      { label: "Live markets in dashboard", href: "/app/markets" },
    ],
    priority: 2,
  },
  {
    id: "referrals",
    category: "Rewards",
    title: "Referral programme",
    question: "How do referrals and commissions work?",
    keywords: ["referral", "refer", "invite", "commission", "affiliate", "referral code", "referral link", "earn from friends", "network"],
    answer:
      "Share your unique referral code or link from the Referrals page. When someone registers with it, they're linked to your network and you can earn referral commission, progress through loyalty levels and unlock named level bonuses. Your referral tree and earnings are shown in your dashboard, and earned referral balance can be transferred to your available balance.",
    links: [{ label: "Referrals dashboard", href: "/app/referrals" }],
    quickReplies: ["How do loyalty levels work?", "Tell me about bonuses"],
    priority: 2,
  },
  {
    id: "bonuses",
    category: "Rewards",
    title: "Bonuses",
    question: "How do bonuses work?",
    keywords: ["bonus", "bonuses", "reward", "promotion", "gift", "bonus balance", "cashback", "loyalty bonus"],
    answer:
      "Bonuses are rewards you earn for qualifying activities such as activating a plan, funding your account, growing referrals or reaching a new loyalty level. They collect in your Bonus Balance, which you can review and transfer to your available balance whenever you're ready from the Bonuses page.",
    links: [{ label: "Bonuses", href: "/app/bonuses" }],
    priority: 1,
  },
  {
    id: "fund-recovery",
    category: "Fund Recovery",
    title: "Fund recovery service",
    question: "Can Recoverly help me recover lost funds?",
    keywords: ["recovery", "recover funds", "lost funds", "scammed", "scam", "fake broker", "pyramid", "unauthorised transaction", "chargeback", "fund recovery", "stolen"],
    answer:
      "I'm truly sorry you've been through that — you're in the right place. Recoverly's Fund Recovery service investigates funds lost to scams, fake brokers, pyramid schemes or unauthorised transactions. Submit your case from the Fund Recovery page with the project name, amount, date and any evidence; our team reviews it and, if accepted, traces the asset movement through a structured process. Recovery isn't guaranteed and depends on how traceable the assets are.",
    links: [{ label: "Start a recovery request", href: "/app/recovery" }],
    quickReplies: ["What does fund recovery cost?", "How long does recovery take?"],
    priority: 3,
  },
  {
    id: "recovery-fees",
    category: "Fund Recovery",
    title: "Recovery fees & timeline",
    question: "What does fund recovery cost and how long does it take?",
    keywords: ["recovery fee", "recovery cost", "data mining fee", "recovery time", "how long recovery", "recovery process", "recovery wallet", "recovery terms"],
    answer:
      "Fund recovery uses a data-mining fee that is confirmed before tracing begins — our team shows the exact fee and payment details in your dashboard after reviewing your case. Internal cases are typically reviewed within {recovery_internal_days} working days and external cases within {recovery_external_days} working days once the fee is confirmed. You can follow each stage from your recovery dashboard, and recovery is never guaranteed.",
    links: [{ label: "Fund Recovery dashboard", href: "/app/recovery" }],
    priority: 2,
  },
  {
    id: "recovery-status",
    category: "Fund Recovery",
    title: "Check recovery status",
    question: "How do I check the status of my recovery request?",
    keywords: ["recovery status", "recovery progress", "recovery pending", "recovery request", "case status", "recovery declined"],
    answer:
      "Open Fund Recovery from your dashboard to see your case timeline, current stage and any next step. If your request is awaiting a fee, the fee amount and payment details appear there; once paid, tracing begins and the progress bar updates as each stage completes. If something doesn't look right or you'd like an update, tell me your case reference and I'll connect you with a specialist.",
    links: [{ label: "Fund Recovery dashboard", href: "/app/recovery" }],
    quickReplies: ["Talk to a human agent"],
    priority: 2,
  },
  {
    id: "ambassador",
    category: "Rewards",
    title: "Ambassador programme",
    question: "How do I become an Ambassador?",
    keywords: ["ambassador", "ambassador programme", "represent", "community", "influencer", "partner", "ambassador fee", "apply ambassador"],
    answer:
      "Recoverly Ambassadors represent us in their communities and receive a boosted referral commission, exclusive privileges and early access to new products. To apply you'll need verified KYC, an active account in good standing and a genuine audience or community. Submit your application from the Ambassador page — once the submission fee is confirmed, the team reviews your eligibility.",
    links: [
      { label: "Ambassador dashboard", href: "/app/ambassador" },
      { label: "About Recoverly", href: "/about" },
    ],
    priority: 2,
  },
  {
    id: "notifications",
    category: "Account",
    title: "Notifications & alerts",
    question: "How do I manage notifications?",
    keywords: ["notifications", "alerts", "bell", "email alerts", "push notifications", "not receiving notifications", "preferences"],
    answer:
      "The bell in your dashboard shows account alerts such as deposit updates, withdrawals, trades, payouts and support replies. Open Notifications to read everything in one place, and visit Settings → Notifications to choose which alert categories and emails you receive. Security alerts about sign-ins and password changes are always sent for your protection.",
    links: [
      { label: "Notifications", href: "/app/notifications" },
      { label: "Notification settings", href: "/app/settings?tab=notifications" },
    ],
    priority: 1,
  },
  {
    id: "account-security",
    category: "Security",
    title: "Keep your account secure",
    question: "How can I protect my account?",
    keywords: ["security", "secure", "hacked", "unauthorized", "phishing", "protect account", "password safe", "2fa", "two factor", "suspicious login"],
    answer:
      "Your security matters. Use a strong, unique password, never share verification codes or sign-in links, and always check that you're on recoverly.live before entering your details. Sessions are protected with signed HTTP-only cookies, passwords are hashed, and every sensitive change triggers a notification and email alert. If you notice suspicious activity, change your password immediately and contact {support_email}.",
    links: [
      { label: "Security overview", href: "/security" },
      { label: "Security settings", href: "/app/settings?tab=security" },
    ],
    quickReplies: ["I think my account was hacked", "Reset my password"],
    priority: 2,
  },
  {
    id: "account-suspended",
    category: "Account",
    title: "Account suspended or restricted",
    question: "Why is my account suspended or restricted?",
    keywords: ["suspended", "blocked", "account locked", "restricted", "frozen", "disabled", "can't trade", "trading blocked", "account under review"],
    answer:
      "I'm sorry for the frustration — let's get this sorted. Accounts or specific features can be temporarily restricted for security checks, pending verification or compliance review. Check Settings → Profile & KYC for any verification notice and your email/notifications for a message from our team. If you don't see a clear reason, tell me your account email and I'll connect you with a specialist who can review it.",
    links: [
      { label: "Profile & KYC", href: "/app/settings?tab=profile" },
      { label: "Notifications", href: "/app/notifications" },
    ],
    quickReplies: ["Talk to a human agent"],
    priority: 2,
  },
  {
    id: "privacy-data",
    category: "Legal",
    title: "Privacy & your data",
    question: "How is my personal data handled?",
    keywords: ["privacy", "data", "personal information", "gdpr", "delete my data", "cookies", "data protection"],
    answer:
      "We collect only what's needed to operate your account safely — details you provide, verification information, transaction activity and limited device/log data. Your data is encrypted in transit and at rest, never sold, and retained only as long as needed for operational and legal purposes. You can read the full Privacy Policy or contact {support_email} to exercise your data rights.",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Cookie Policy", href: "/privacy-policy" },
    ],
    priority: 1,
  },
  {
    id: "terms-risk",
    category: "Legal",
    title: "Terms & risk disclosure",
    question: "Where can I read the terms and risk disclosure?",
    keywords: ["terms", "conditions", "risk", "risk disclosure", "agreement", "rules", "legal documents", "lose money"],
    answer:
      "Our Terms & Conditions explain account rules, trading, deposits and withdrawals, while the Risk Disclosure summarises market, leverage, liquidity and automated-strategy risks. In short: trading involves risk, leverage magnifies losses, and no return is guaranteed. I'd encourage you to read both before investing — I can point you to either page.",
    links: [
      { label: "Terms & Conditions", href: "/terms-and-conditions" },
      { label: "Risk Disclosure", href: "/risk-disclosure" },
      { label: "License & Regulation", href: "/license" },
    ],
    priority: 1,
  },
  {
    id: "academy",
    category: "Learn",
    title: "Recoverly Academy",
    question: "Where can I learn about trading?",
    keywords: ["academy", "learn", "education", "guide", "tutorial", "how to trade for beginners", "training", "blog", "articles", "course"],
    answer:
      "Recoverly Academy is our free learning hub with plain-English guides on trading, leverage, risk management, plans, crypto and more. The Blog also covers product updates and market insights. If you tell me what you'd like to understand — for example leverage or staking — I'll explain it and point you to the right guide.",
    links: [
      { label: "Recoverly Academy", href: "/academy" },
      { label: "Blog", href: "/blog" },
      { label: "FAQs", href: "/faqs" },
    ],
    priority: 1,
  },
  {
    id: "page-trouble",
    category: "Support",
    title: "Page or app not working",
    question: "The website isn't loading properly",
    keywords: ["not loading", "page error", "blank page", "app not working", "website down", "slow", "glitch", "bug", "maintenance", "can't open", "frozen"],
    answer:
      "Let's get things working again. Try refreshing the page, clearing your browser cache or opening recoverly.live in a private window or another browser. If you're on mobile, check your connection and update your browser. If the whole site is under maintenance you'll see a notice with an expected return time. Still stuck? Tell me which page and device you're using and I'll help or bring in a specialist.",
    links: [{ label: "Go to homepage", href: "/" }],
    quickReplies: ["Talk to a human agent"],
    priority: 1,
  },
  {
    id: "change-language",
    category: "Support",
    title: "Change chat language",
    question: "Can I chat in another language?",
    keywords: ["language", "translate", "english", "spanish", "french", "arabic", "chinese", "speak my language", "change language"],
    answer:
      "Absolutely — I can chat with you in over 80 languages. Open the language selector at the top of this chat and choose your preferred language; from then on, every reply from me and from our human support team is automatically translated for you, so you can write in your own language and be understood.",
    quickReplies: ["Talk to a human agent"],
    priority: 1,
  },
  {
    id: "human-handoff",
    category: "Support",
    title: "Talk to a human agent",
    question: "Can I speak with a real person?",
    keywords: ["human", "agent", "real person", "representative", "live agent", "talk to someone", "speak to support", "customer care", "operator", "specialist"],
    answer:
      "Of course — I'll connect you with a member of our support team. I've flagged this chat for a specialist; you can stay right here and the next available agent will join this conversation. Your messages and language preference are shared with them so you won't need to repeat yourself.",
    links: [],
    priority: 4,
  },
];

/** Built-in canned replies available to agents in the composer. */
export const CANNED_REPLIES: { title: string; body: string }[] = [
  { title: "Greeting", body: "Hello! Thank you for reaching out to Recoverly Support. I'm {agent}, and I'll be happy to help you today." },
  { title: "Ask for details", body: "I'd be glad to look into this for you. Could you please share your account email and any reference number related to this request?" },
  { title: "Investigating", body: "Thank you for those details. I'm checking this with our team now and will update you as soon as I have more information." },
  { title: "Deposit review", body: "I understand your deposit hasn't reflected yet. I've escalated this to our payments team for review and will keep you updated here as soon as it's resolved." },
  { title: "Withdrawal review", body: "Thanks for your patience. Withdrawals go through a security review before payout — I've flagged yours for priority review and will update you shortly." },
  { title: "KYC guidance", body: "To complete verification, please go to Settings → Profile & KYC and upload a clear photo of your government-issued ID plus a selfie. Once submitted, our team will review it for you." },
  { title: "Plan explanation", body: "Each plan shows its daily return band, cycle length, payout schedule and minimum amount before you activate it. I'd recommend choosing an amount you're comfortable leaving for the full cycle. Would you like me to point you to a plan that fits your budget?" },
  { title: "Risk reminder", body: "I want to be transparent with you: trading and managed plans involve risk, and returns are not guaranteed. It's best to invest only what you can afford to lose." },
  { title: "Wait briefly", body: "Thank you for waiting — I'm still working on this for you and will share an update here as soon as possible." },
  { title: "Closing", body: "I'm glad I could help. If you need anything else, just reply here — our team is available 24/7. Thank you for choosing Recoverly!" },
];
