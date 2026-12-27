import { Pool, type QueryResult, type QueryResultRow } from "pg";
import { INSTRUMENTS } from "./instruments";
import { DEPOSIT_METHODS } from "./market";
import { FEATURES } from "./features";
import { TRADE_SECTORS } from "./sectors";
import { EXTRA_FAQS } from "./faq-seed";

type GlobalDb = {
  pool?: Pool;
  ready?: Promise<void>;
};

const g = globalThis as unknown as GlobalDb;

export const DEFAULT_BOTS = [
  {
    name: "Recoverly Nova",
    slug: "recoverly-nova",
    tagline: "Low-risk momentum scalper for steady daily gains.",
    daily_min: 1.5,
    daily_max: 3.2,
    min: 100,
    max: 999,
    duration: 7,
    duration_type: "days",
    color: "cyan",
    logo: "/brand/recoverly-mark.png",
  },
  {
    name: "Recoverly Pulse",
    slug: "recoverly-pulse",
    tagline: "Balanced swing engine tuned for volatile altcoin pairs.",
    daily_min: 2.5,
    daily_max: 4.8,
    min: 500,
    max: 4999,
    duration: 14,
    duration_type: "days",
    color: "violet",
    logo: "/brand/recoverly-mark.png",
  },
  {
    name: "Recoverly Apex",
    slug: "recoverly-apex",
    tagline: "High-conviction leveraged strategy for serious capital.",
    daily_min: 4.0,
    daily_max: 6.5,
    min: 2500,
    max: 24999,
    duration: 30,
    duration_type: "days",
    color: "amber",
    logo: "/brand/recoverly-mark.png",
  },
] as const;

export const DEFAULT_SETTINGS: Record<string, string> = {
  deposit_min: "10",
  deposit_fee_pct: "1",
  withdraw_min: "20",
  withdraw_fee_pct: "1",
  transfer_fee_pct: "1",
  transfer_fee_fixed: "0",
  transfer_min: "10",
  transfer_max: "10000",
  transfer_daily_limit: "50000",
  transfers_enabled: "true",
  plans_enabled: "true",
  referral_pct: "5",
  admin_email: "admin@recoverly.live",
  email_from: "no-reply@recoverly.live",
  email_from_name: "Recoverly",
  email_enabled: "true",
  trade_fee_pct: "0.05",
  trade_min_margin: "10",
  maintenance_mode: "false",
  signup_enabled: "true",
  trading_enabled: "true",
  deposits_enabled: "true",
  withdrawals_enabled: "true",
  bots_enabled: "true",
  referrals_enabled: "true",
  announcement: "",
  support_email: "support@recoverly.live",
  address_USDT_TRC20: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
  address_USDT_ERC20: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72",
  address_BTC: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  address_ETH: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72",
  address_USDC_ERC20: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72",

  // Company / general settings
  company_name: "Recoverly",
  company_title: "Recoverly - Crypto Trading Exchange",
  company_home_url: "https://recoverly.live",
  company_timezone: "UTC",
  company_location: "London, United Kingdom",
  company_currency: "USD",
  company_logo: "/brand/recoverly-logo.png",
  company_favicon: "/brand/recoverly-favicon.png",
  company_description:
    "Trade crypto futures, margin, forex, bonds and ETFs. Earn daily percentage income with cloud mining and staking on Recoverly.",
  company_video_url: "https://www.youtube.com/watch?v=pp6S1eZaO6A",
  company_email: "support@recoverly.live",
  company_phone: "+1 (555) 010-2040",
  company_address: "1 Canada Square, Canary Wharf, London",
  company_registration: "Company No. 14892031",
  social_facebook: "",
  social_twitter: "",
  social_instagram: "",
  social_linkedin: "",
  social_youtube: "",
  social_telegram: "",
  social_whatsapp: "",
  social_discord: "",
  maintenance_message: "We are upgrading the platform and will be back shortly. Thank you for your patience.",
  maintenance_eta: "",
  cookies_enabled: "true",
  cookie_title: "Cookie Policy",
  cookie_message:
    "We use cookies and similar technologies to enhance your browsing experience, analyze site traffic, and personalize content. By clicking Accept All, you consent to our use of cookies.",
  cookie_accept_label: "Accept All",
  cookie_decline_label: "Decline",
  cookie_policy_url: "/privacy-policy",
  preloader_enabled: "true",
  homepage_content: "",
  languages_enabled: "true",
  disabled_languages: "",

  // KYC gating — trading and withdrawals require verified identity by default.
  kyc_gate_enabled: "true",
  kyc_required_plans: "true",
  kyc_required_bots: "true",
  kyc_required_trading: "true",
  kyc_required_portfolio: "true",
  kyc_required_mining: "true",
  kyc_required_staking: "true",
  kyc_required_withdrawals: "true",
  kyc_required_transfers: "false",
  kyc_required_deposits: "false",
  kyc_required_ambassador: "true",
  kyc_required_recovery: "false",
  kyc_instructions:
    "Verify your identity with a government-issued photo ID and a selfie before trading, mining, staking or withdrawing. Most submissions are reviewed within 24 hours.",

  // Crypto earning settings
  mining_enabled: "true",
  staking_enabled: "true",
  live_chat_enabled: "true",
  live_chat_provider: "recoverly",
  live_chat_smartsupp_key: "",
  live_chat_widget_code: "",
  live_chat_show_public: "true",
  live_chat_show_app: "true",
  live_chat_pages_mode: "all",
  live_chat_pages: "[]",
  live_chat_widget_name: "Recoverly Support",
  live_chat_widget_tagline: "AI + human support · Typically replies instantly",
  live_chat_company_display_name: "Recoverly",
  live_chat_icon: "/brand/recoverly-mark.png",
  live_chat_launcher_text: "Chat with us",
  live_chat_show_launcher_text: "true",
  live_chat_accent: "#10d98c",
  live_chat_accent_2: "#22d3ee",
  live_chat_position: "right",
  live_chat_welcome_message:
    "Hi there 👋 I'm {ai_name}, your Recoverly assistant. Ask me anything about your account, deposits, plans, trading or our services — I'm here to help.",
  live_chat_offline_message:
    "Our team is currently offline. Leave your question here and our AI assistant will help right away — a specialist will reply as soon as we're back.",
  live_chat_ai_enabled: "true",
  live_chat_ai_name: "Ava",
  live_chat_ai_role: "Recoverly AI Assistant",
  live_chat_ai_avatar: "",
  live_chat_ai_tone:
    "warm, friendly, respectful, convincing, engaging, understanding, caring, supportive, professional, analytical, advertising and patient",
  live_chat_ai_greeting: "Hello! Welcome to {company}. I'm {ai_name}. How can I make your day easier?",
  live_chat_quick_replies:
    '["How do I deposit funds?","Explore investment plans","How do withdrawals work?","Talk to a human agent"]',
  live_chat_show_typing_visitor: "true",
  live_chat_show_typing_agent: "true",
  live_chat_show_ai_typing: "true",
  live_chat_handoff_enabled: "true",
  live_chat_collect_email: "true",
  live_chat_auto_handoff_after: "2",
  live_chat_notify_new_visitor: "true",
  live_chat_notify_navigation: "true",
  live_chat_notify_messages: "true",
  live_chat_sound_enabled: "true",
  live_chat_push_enabled: "true",
  live_chat_vapid_public: "",
  live_chat_vapid_private: "",
  live_chat_ai_model: "",

  // Fund recovery
  recovery_enabled: "true",
  recovery_fee_type: "fixed",
  recovery_fee_amount: "50",
  recovery_fee_pct: "10",
  recovery_wallet: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
  recovery_wallet_network: "USDT TRC20",
  recovery_intro:
    "Lost funds to a pyramid scheme, fake broker or an unauthorised transaction? Submit a fund recovery request and our cloud data-mining team will trace the movement of your assets.",
  recovery_terms:
    "Fund recovery is a tracing and investigation service. A data-mining fee is required before the investigation begins. Recovery is not guaranteed and depends on the traceability of the assets. Internal cases are reviewed within 3 working days and external cases within 5 working days.",
  recovery_internal_days: "3",
  recovery_external_days: "5",

  // Ambassador programme
  ambassador_enabled: "true",
  ambassador_fee: "99",
  ambassador_wallet: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
  ambassador_network: "USDT TRC20",
  ambassador_terms:
    "Ambassadors represent Recoverly in their community. Approved ambassadors receive a boosted referral commission, exclusive privileges and early access to new products. The submission fee is non-refundable once review begins.",
  ambassador_requirements:
    "Verified KYC, an active account in good standing and a genuine audience or community. The review team checks eligibility after your submission fee is confirmed.",
  ambassador_privileges: "",
  ambassador_commission_pct: "15",
  ambassador_min_level: "1",

  // Trade portfolio (Forex / Margin / Futures)
  portfolio_fee_pct: "2",
  portfolio_min_stake: "50",
  portfolio_max_stake: "50000",
  portfolio_forex_enabled: "true",
  portfolio_margin_enabled: "true",
  portfolio_futures_enabled: "true",
  portfolio_forex_min: "100",
  portfolio_margin_min: "100",
  portfolio_futures_min: "250",
  portfolio_forex_leverage: "30",
  portfolio_margin_leverage: "20",
  portfolio_futures_leverage: "20",
  portfolio_durations: "5,15,30,60,120,1440,4320,10080",

  // Telegram channel
  telegram_enabled: "false",
  telegram_bot_token: "",
  telegram_channel_id: "",
};

const FEATURED = new Set(["BTC/USD", "NVDA", "SPY", "XAU/USD", "EUR/USD", "ES=F", "TLT"]);

function getPool(): Pool {
  if (!g.pool) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL is not configured. Add your Postgres connection string to .env.local.");
    }
    const isLocal = /localhost|127\.0\.0\.1/.test(url);
    g.pool = new Pool({
      connectionString: url,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 10_000,
    });
  }
  return g.pool;
}

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

async function initSchema(): Promise<void> {
  const pool = getPool();
  const client = await pool.connect();
  try {
    // Transaction-scoped advisory lock: safe with pgbouncer/Neon pooling because the
    // backend is pinned for the whole transaction and the lock releases on COMMIT/ROLLBACK.
    await client.query("BEGIN");
    await client.query("SET LOCAL statement_timeout = '20000'");
    await client.query("SELECT pg_advisory_xact_lock(91726342)");
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        balance NUMERIC(16,2) NOT NULL DEFAULT 0,
        referral_code TEXT UNIQUE NOT NULL,
        referred_by INTEGER REFERENCES users(id),
        kyc_status TEXT NOT NULL DEFAULT 'none',
        status TEXT NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS password_resets (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT UNIQUE NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        used_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_password_resets_user ON password_resets(user_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS bots (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        tagline TEXT NOT NULL DEFAULT '',
        daily_min NUMERIC(6,2) NOT NULL,
        daily_max NUMERIC(6,2) NOT NULL,
        min NUMERIC(16,2) NOT NULL,
        max NUMERIC(16,2) NOT NULL,
        duration INTEGER NOT NULL,
        duration_type TEXT NOT NULL DEFAULT 'days',
        status BOOLEAN NOT NULL DEFAULT TRUE,
        color TEXT NOT NULL DEFAULT 'violet',
        logo TEXT NOT NULL DEFAULT '/brand/recoverly-mark.png',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bot_activations (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        bot_id INTEGER NOT NULL REFERENCES bots(id),
        capital NUMERIC(16,2) NOT NULL,
        balance NUMERIC(16,2) NOT NULL,
        profit NUMERIC(16,2) NOT NULL DEFAULT 0,
        expires_at TIMESTAMPTZ NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        last_accrued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bot_histories (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        activation_id INTEGER NOT NULL REFERENCES bot_activations(id) ON DELETE CASCADE,
        bot_id INTEGER NOT NULL REFERENCES bots(id),
        profit NUMERIC(16,2) NOT NULL,
        profit_percent NUMERIC(6,2) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type TEXT NOT NULL,
        amount NUMERIC(16,2) NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'completed',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS deposits (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        ref TEXT UNIQUE NOT NULL,
        method TEXT NOT NULL,
        amount NUMERIC(16,2) NOT NULL,
        fee NUMERIC(16,2) NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'pending',
        address TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS withdrawals (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        ref TEXT UNIQUE NOT NULL,
        method TEXT NOT NULL,
        address TEXT NOT NULL,
        amount NUMERIC(16,2) NOT NULL,
        fee NUMERIC(16,2) NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS positions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        symbol TEXT NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        side TEXT NOT NULL CHECK (side IN ('long','short')),
        product TEXT NOT NULL DEFAULT 'margin',
        leverage NUMERIC(6,2) NOT NULL DEFAULT 1,
        qty NUMERIC(24,8) NOT NULL,
        entry_price NUMERIC(24,8) NOT NULL,
        margin NUMERIC(16,2) NOT NULL,
        fee NUMERIC(16,2) NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'open',
        close_price NUMERIC(24,8),
        realized_pnl NUMERIC(16,2),
        opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        closed_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS instruments (
        symbol TEXT PRIMARY KEY,
        enabled BOOLEAN NOT NULL DEFAULT TRUE,
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        sort INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_activations_user ON bot_activations(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_histories_user ON bot_histories(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_deposits_user ON deposits(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_withdrawals_user ON withdrawals(user_id, created_at DESC);
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        audience TEXT NOT NULL DEFAULT 'user',
        kind TEXT NOT NULL DEFAULT 'system',
        title TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '',
        link TEXT NOT NULL DEFAULT '',
        read_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS user_prefs (
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        key TEXT NOT NULL,
        value TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, key)
      );

      CREATE TABLE IF NOT EXISTS support_tickets (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        subject TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'general',
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'open',
        admin_reply TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS referral_levels (
        id SERIAL PRIMARY KEY,
        level INTEGER UNIQUE NOT NULL,
        name TEXT NOT NULL,
        min_referrals INTEGER NOT NULL DEFAULT 0,
        bonus_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        bonus_name TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        status BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS loyalty_tasks (
        id SERIAL PRIMARY KEY,
        level INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        task_type TEXT NOT NULL DEFAULT 'trade_count',
        target_value NUMERIC(16,2) NOT NULL DEFAULT 1,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        sort INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bonus_rules (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        feature_slug TEXT NOT NULL DEFAULT 'all',
        trigger_event TEXT NOT NULL DEFAULT 'plan_activation',
        reward_type TEXT NOT NULL DEFAULT 'fixed',
        amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        percentage NUMERIC(6,2) NOT NULL DEFAULT 0,
        description TEXT NOT NULL DEFAULT '',
        status BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bonus_rewards (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        rule_id INTEGER REFERENCES bonus_rules(id) ON DELETE SET NULL,
        category TEXT NOT NULL DEFAULT 'bonus',
        feature_slug TEXT NOT NULL DEFAULT '',
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        amount NUMERIC(16,2) NOT NULL,
        status TEXT NOT NULL DEFAULT 'available',
        reference TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        settled_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS plans (
        id SERIAL PRIMARY KEY,
        feature_slug TEXT NOT NULL DEFAULT 'stocks-etfs',
        name TEXT NOT NULL,
        tagline TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        amount_type TEXT NOT NULL DEFAULT 'range',
        min_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        max_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        fixed_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        duration INTEGER NOT NULL DEFAULT 30,
        daily_min NUMERIC(6,2) NOT NULL DEFAULT 0,
        daily_max NUMERIC(6,2) NOT NULL DEFAULT 0,
        required_referral_level INTEGER NOT NULL DEFAULT 0,
        unlock_level INTEGER NOT NULL DEFAULT 0,
        payout_frequency TEXT NOT NULL DEFAULT 'daily',
        icon TEXT NOT NULL DEFAULT '',
        status BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS plan_activations (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        plan_id INTEGER NOT NULL REFERENCES plans(id),
        capital NUMERIC(16,2) NOT NULL,
        profit NUMERIC(16,2) NOT NULL DEFAULT 0,
        pending_payout NUMERIC(16,2) NOT NULL DEFAULT 0,
        expires_at TIMESTAMPTZ NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        payout_frequency TEXT NOT NULL DEFAULT 'daily',
        last_accrued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_payout_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ended_notified BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS plan_histories (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        activation_id INTEGER NOT NULL REFERENCES plan_activations(id) ON DELETE CASCADE,
        plan_id INTEGER NOT NULL REFERENCES plans(id),
        profit NUMERIC(16,2) NOT NULL,
        profit_percent NUMERIC(6,2) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS transfers (
        id SERIAL PRIMARY KEY,
        sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount NUMERIC(16,2) NOT NULL,
        fee NUMERIC(16,2) NOT NULL DEFAULT 0,
        note TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS email_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        to_email TEXT NOT NULL,
        event TEXT NOT NULL,
        subject TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'sent',
        provider TEXT NOT NULL DEFAULT '',
        error TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS payment_methods (
        id SERIAL PRIMARY KEY,
        direction TEXT NOT NULL CHECK (direction IN ('deposit','withdrawal')),
        category TEXT NOT NULL DEFAULT 'crypto' CHECK (category IN ('crypto','bank','bank_transfer')),
        processing TEXT NOT NULL DEFAULT 'manual' CHECK (processing IN ('manual','automatic')),
        name TEXT NOT NULL,
        slug TEXT NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        network TEXT NOT NULL DEFAULT '',
        details TEXT NOT NULL DEFAULT '',
        instructions TEXT NOT NULL DEFAULT '',
        min_amount NUMERIC(16,2) NOT NULL DEFAULT 10,
        max_amount NUMERIC(16,2) NOT NULL DEFAULT 100000,
        fee_pct NUMERIC(6,2) NOT NULL DEFAULT 0,
        icon TEXT NOT NULL DEFAULT '',
        auto_approve BOOLEAN NOT NULL DEFAULT FALSE,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        sort INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (direction, slug)
      );

      CREATE INDEX IF NOT EXISTS idx_positions_user ON positions(user_id, opened_at DESC);
      CREATE INDEX IF NOT EXISTS idx_positions_open ON positions(status, user_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_notifications_audience ON notifications(audience, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_tickets_user ON support_tickets(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_bonus_rewards_user ON bonus_rewards(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_plan_activations_user ON plan_activations(user_id, status);
      CREATE INDEX IF NOT EXISTS idx_transfers_sender ON transfers(sender_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_email_logs_created ON email_logs(created_at DESC);

      CREATE TABLE IF NOT EXISTS kyc_submissions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        full_name TEXT NOT NULL,
        country TEXT NOT NULL,
        document_type TEXT NOT NULL,
        document_number TEXT NOT NULL DEFAULT '',
        document_url TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        reason TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        reviewed_at TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_kyc_submissions_user ON kyc_submissions(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_kyc_submissions_status ON kyc_submissions(status, created_at DESC);

      CREATE TABLE IF NOT EXISTS blog_posts (
        id SERIAL PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        excerpt TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL DEFAULT '',
        cover_image TEXT NOT NULL DEFAULT '',
        author TEXT NOT NULL DEFAULT 'Recoverly Desk',
        status TEXT NOT NULL DEFAULT 'published',
        published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS faqs (
        id SERIAL PRIMARY KEY,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'General',
        sort INTEGER NOT NULL DEFAULT 0,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        show_on_site BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS fund_recovery_requests (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        source TEXT NOT NULL DEFAULT 'external',
        project_name TEXT NOT NULL DEFAULT '',
        amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        loss_date TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        evidence TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending_review',
        fee_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        payment_ref TEXT NOT NULL DEFAULT '',
        admin_note TEXT NOT NULL DEFAULT '',
        started_at TIMESTAMPTZ,
        due_at TIMESTAMPTZ,
        completed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_recovery_user ON fund_recovery_requests(user_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS trade_accounts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        trade_type TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (user_id, trade_type)
      );

      CREATE TABLE IF NOT EXISTS portfolio_trades (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        trade_type TEXT NOT NULL,
        symbol TEXT NOT NULL,
        side TEXT NOT NULL DEFAULT 'long',
        amount NUMERIC(16,2) NOT NULL,
        duration_minutes INTEGER NOT NULL DEFAULT 5,
        entry_price NUMERIC(24,8) NOT NULL DEFAULT 0,
        target_pct NUMERIC(6,2) NOT NULL DEFAULT 3,
        fee_pct NUMERIC(6,2) NOT NULL DEFAULT 2,
        opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ends_at TIMESTAMPTZ NOT NULL,
        paused_at TIMESTAMPTZ,
        paused_ms BIGINT NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'active',
        closed_at TIMESTAMPTZ,
        exit_price NUMERIC(24,8),
        profit NUMERIC(16,2) NOT NULL DEFAULT 0,
        fee NUMERIC(16,2) NOT NULL DEFAULT 0,
        payout NUMERIC(16,2) NOT NULL DEFAULT 0,
        admin_note TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_portfolio_trades_user ON portfolio_trades(user_id, status, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_portfolio_trades_due ON portfolio_trades(status, ends_at);

      CREATE TABLE IF NOT EXISTS sector_settings (
        slug TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        tagline TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        min_level INTEGER NOT NULL DEFAULT 0,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS ambassador_requests (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'pending_review',
        fee_amount NUMERIC(16,2) NOT NULL DEFAULT 0,
        payment_ref TEXT NOT NULL DEFAULT '',
        note TEXT NOT NULL DEFAULT '',
        admin_note TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        reviewed_at TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_ambassador_requests_user ON ambassador_requests(user_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS ambassador_tasks (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        metric TEXT NOT NULL DEFAULT 'referrals',
        target_value NUMERIC(16,2) NOT NULL DEFAULT 1,
        reward TEXT NOT NULL DEFAULT '',
        sort INTEGER NOT NULL DEFAULT 0,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Recoverly Live Chat — visitors, conversations, messages, events, agents and push.
    await client.query(`
      CREATE TABLE IF NOT EXISTS chat_visitors (
        id TEXT PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        name TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        ip TEXT NOT NULL DEFAULT '',
        country TEXT NOT NULL DEFAULT '',
        region TEXT NOT NULL DEFAULT '',
        city TEXT NOT NULL DEFAULT '',
        latitude DOUBLE PRECISION,
        longitude DOUBLE PRECISION,
        timezone TEXT NOT NULL DEFAULT '',
        device_type TEXT NOT NULL DEFAULT 'desktop',
        browser TEXT NOT NULL DEFAULT '',
        os TEXT NOT NULL DEFAULT '',
        user_agent TEXT NOT NULL DEFAULT '',
        language TEXT NOT NULL DEFAULT 'en',
        referrer TEXT NOT NULL DEFAULT '',
        landing_page TEXT NOT NULL DEFAULT '',
        current_page TEXT NOT NULL DEFAULT '/',
        current_page_title TEXT NOT NULL DEFAULT '',
        is_online BOOLEAN NOT NULL DEFAULT TRUE,
        is_typing BOOLEAN NOT NULL DEFAULT FALSE,
        typing_until TIMESTAMPTZ,
        first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        returned_at TIMESTAMPTZ,
        left_at TIMESTAMPTZ,
        visit_count INTEGER NOT NULL DEFAULT 1,
        total_active_seconds INTEGER NOT NULL DEFAULT 0,
        current_visit_id TEXT NOT NULL DEFAULT '',
        metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_chat_visitors_online ON chat_visitors(is_online, last_seen_at DESC);
      CREATE INDEX IF NOT EXISTS idx_chat_visitors_seen ON chat_visitors(last_seen_at DESC);
      CREATE INDEX IF NOT EXISTS idx_chat_visitors_email ON chat_visitors(email);

      CREATE TABLE IF NOT EXISTS chat_visits (
        id TEXT PRIMARY KEY,
        visitor_id TEXT NOT NULL REFERENCES chat_visitors(id) ON DELETE CASCADE,
        started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ended_at TIMESTAMPTZ,
        exit_page TEXT NOT NULL DEFAULT '',
        duration_seconds INTEGER NOT NULL DEFAULT 0,
        pages_count INTEGER NOT NULL DEFAULT 0,
        referrer TEXT NOT NULL DEFAULT '',
        ip TEXT NOT NULL DEFAULT '',
        user_agent TEXT NOT NULL DEFAULT '',
        device_type TEXT NOT NULL DEFAULT 'desktop',
        browser TEXT NOT NULL DEFAULT '',
        os TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_chat_visits_visitor ON chat_visits(visitor_id, started_at DESC);

      CREATE TABLE IF NOT EXISTS chat_visitor_pages (
        id BIGSERIAL PRIMARY KEY,
        visitor_id TEXT NOT NULL REFERENCES chat_visitors(id) ON DELETE CASCADE,
        visit_id TEXT NOT NULL,
        path TEXT NOT NULL,
        title TEXT NOT NULL DEFAULT '',
        entered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        left_at TIMESTAMPTZ,
        duration_seconds INTEGER NOT NULL DEFAULT 0,
        seq INTEGER NOT NULL DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS idx_chat_visitor_pages_visitor ON chat_visitor_pages(visitor_id, entered_at DESC);
      CREATE INDEX IF NOT EXISTS idx_chat_visitor_pages_visit ON chat_visitor_pages(visit_id, entered_at DESC);

      CREATE TABLE IF NOT EXISTS chat_conversations (
        id BIGSERIAL PRIMARY KEY,
        public_id TEXT UNIQUE NOT NULL,
        visitor_id TEXT NOT NULL REFERENCES chat_visitors(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'ai',
        assigned_agent_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        assigned_at TIMESTAMPTZ,
        language TEXT NOT NULL DEFAULT 'en',
        subject TEXT NOT NULL DEFAULT '',
        priority TEXT NOT NULL DEFAULT 'normal',
        ai_enabled BOOLEAN NOT NULL DEFAULT TRUE,
        handoff_requested_at TIMESTAMPTZ,
        handoff_reason TEXT NOT NULL DEFAULT '',
        agent_typing_until TIMESTAMPTZ,
        agent_typing_id INTEGER,
        last_message_at TIMESTAMPTZ,
        last_message_preview TEXT NOT NULL DEFAULT '',
        last_sender_type TEXT NOT NULL DEFAULT '',
        unread_agent_count INTEGER NOT NULL DEFAULT 0,
        unread_visitor_count INTEGER NOT NULL DEFAULT 0,
        visitor_rating INTEGER,
        visitor_feedback TEXT NOT NULL DEFAULT '',
        tags TEXT[] NOT NULL DEFAULT '{}',
        closed_at TIMESTAMPTZ,
        closed_by INTEGER,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_chat_conversations_visitor ON chat_conversations(visitor_id, updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_chat_conversations_status ON chat_conversations(status, updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_chat_conversations_agent ON chat_conversations(assigned_agent_id, status);

      CREATE TABLE IF NOT EXISTS chat_messages (
        id BIGSERIAL PRIMARY KEY,
        public_id TEXT UNIQUE NOT NULL,
        conversation_id BIGINT NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
        sender_type TEXT NOT NULL DEFAULT 'visitor',
        sender_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        sender_name TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL DEFAULT '',
        english_text TEXT NOT NULL DEFAULT '',
        visitor_text TEXT NOT NULL DEFAULT '',
        language TEXT NOT NULL DEFAULT 'en',
        translated BOOLEAN NOT NULL DEFAULT FALSE,
        translation_error TEXT NOT NULL DEFAULT '',
        kind TEXT NOT NULL DEFAULT 'text',
        client_id TEXT NOT NULL DEFAULT '',
        meta JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        delivered_at TIMESTAMPTZ,
        read_at TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation ON chat_messages(conversation_id, id);
      CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at DESC);

      CREATE TABLE IF NOT EXISTS chat_events (
        id BIGSERIAL PRIMARY KEY,
        type TEXT NOT NULL,
        conversation_id BIGINT,
        visitor_id TEXT,
        actor_type TEXT NOT NULL DEFAULT 'system',
        actor_id INTEGER,
        payload JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_chat_events_created ON chat_events(id DESC);
      CREATE INDEX IF NOT EXISTS idx_chat_events_visitor ON chat_events(visitor_id, id DESC);

      CREATE TABLE IF NOT EXISTS chat_agent_presence (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'offline',
        current_view TEXT NOT NULL DEFAULT '',
        active_conversation_id BIGINT,
        last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ip TEXT NOT NULL DEFAULT '',
        user_agent TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS chat_agent_activity (
        id BIGSERIAL PRIMARY KEY,
        agent_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        conversation_id BIGINT,
        action TEXT NOT NULL,
        detail TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_chat_agent_activity_created ON chat_agent_activity(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_chat_agent_activity_agent ON chat_agent_activity(agent_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS chat_push_subscriptions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        endpoint TEXT UNIQUE NOT NULL,
        p256dh TEXT NOT NULL,
        auth TEXT NOT NULL,
        user_agent TEXT NOT NULL DEFAULT '',
        prefs JSONB NOT NULL DEFAULT '{"new_visitor":true,"visitor_returned":true,"new_message":true,"handoff":true,"navigation":true,"sound":true}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_used_at TIMESTAMPTZ,
        failure_count INTEGER NOT NULL DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS idx_chat_push_user ON chat_push_subscriptions(user_id);

      CREATE TABLE IF NOT EXISTS chat_knowledge (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'General',
        question TEXT NOT NULL DEFAULT '',
        keywords TEXT NOT NULL DEFAULT '',
        answer TEXT NOT NULL,
        links JSONB NOT NULL DEFAULT '[]'::jsonb,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        sort INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS chat_sites (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL DEFAULT '',
        domain TEXT NOT NULL DEFAULT '',
        site_key TEXT UNIQUE NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_chat_sites_domain ON chat_sites(domain);
    `);

    // Forward-compatible column additions for existing deployments.
    await client.query("ALTER TABLE chat_conversations ADD COLUMN IF NOT EXISTS agent_typing_until TIMESTAMPTZ");
    await client.query("ALTER TABLE chat_conversations ADD COLUMN IF NOT EXISTS agent_typing_id INTEGER");
    await client.query("ALTER TABLE chat_visitors ADD COLUMN IF NOT EXISTS site_id INTEGER REFERENCES chat_sites(id) ON DELETE SET NULL");
    await client.query("ALTER TABLE chat_conversations ADD COLUMN IF NOT EXISTS site_id INTEGER REFERENCES chat_sites(id) ON DELETE SET NULL");
    await client.query("CREATE INDEX IF NOT EXISTS idx_chat_visitors_site ON chat_visitors(site_id)");
    await client.query("CREATE INDEX IF NOT EXISTS idx_chat_conversations_site ON chat_conversations(site_id)");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active'");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS bonus_balance NUMERIC(16,2) NOT NULL DEFAULT 0");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_level INTEGER NOT NULL DEFAULT 0");
    await client.query("ALTER TABLE bots ADD COLUMN IF NOT EXISTS required_referral_level INTEGER NOT NULL DEFAULT 0");
    await client.query("ALTER TABLE bot_activations ADD COLUMN IF NOT EXISTS ended_notified BOOLEAN NOT NULL DEFAULT FALSE");

    // Loyalty level + plan payout enhancements.
    const planCols = await client.query<{ column_name: string }>(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'plans' AND column_name IN ('unlock_level','payout_frequency')",
    );
    const existingPlanCols = new Set(planCols.rows.map((r) => r.column_name));
    if (!existingPlanCols.has("unlock_level")) {
      await client.query("ALTER TABLE plans ADD COLUMN unlock_level INTEGER NOT NULL DEFAULT 0");
      await client.query("UPDATE plans SET unlock_level = required_referral_level WHERE required_referral_level > 0");
    }
    if (!existingPlanCols.has("payout_frequency")) {
      await client.query("ALTER TABLE plans ADD COLUMN payout_frequency TEXT NOT NULL DEFAULT 'daily'");
      await client.query(
        "UPDATE plans SET payout_frequency = CASE WHEN name ILIKE '%elite%' THEN 'monthly' WHEN name ILIKE '%pro%' THEN 'weekly' ELSE 'daily' END",
      );
    }
    const botCols = await client.query<{ column_name: string }>(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'bots' AND column_name = 'unlock_level'",
    );
    if (botCols.rowCount === 0) {
      await client.query("ALTER TABLE bots ADD COLUMN unlock_level INTEGER NOT NULL DEFAULT 0");
      await client.query("UPDATE bots SET unlock_level = required_referral_level WHERE required_referral_level > 0");
    }
    await client.query("ALTER TABLE plan_activations ADD COLUMN IF NOT EXISTS payout_frequency TEXT NOT NULL DEFAULT 'daily'");
    await client.query("ALTER TABLE plan_activations ADD COLUMN IF NOT EXISTS pending_payout NUMERIC(16,2) NOT NULL DEFAULT 0");
    await client.query("ALTER TABLE plan_activations ADD COLUMN IF NOT EXISTS last_payout_at TIMESTAMPTZ NOT NULL DEFAULT NOW()");
    await client.query("ALTER TABLE referral_levels ADD COLUMN IF NOT EXISTS bonus_name TEXT NOT NULL DEFAULT ''");

    // Multiple administrators with roles + extended user profile / contact fields.
    await client.query("DROP INDEX IF EXISTS idx_single_admin");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_role TEXT NOT NULL DEFAULT ''");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT ''");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT ''");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS whatsapp TEXT NOT NULL DEFAULT ''");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram TEXT NOT NULL DEFAULT ''");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS zangi TEXT NOT NULL DEFAULT ''");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verify_token TEXT NOT NULL DEFAULT ''");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS ambassador_status TEXT NOT NULL DEFAULT 'none'");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS ambassador_since TIMESTAMPTZ");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS trading_blocked BOOLEAN NOT NULL DEFAULT FALSE");
    await client.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT NOT NULL DEFAULT ''");
    await client.query("UPDATE users SET admin_role = 'super_admin' WHERE role = 'admin' AND admin_role = ''");
    await client.query("ALTER TABLE portfolio_trades ADD COLUMN IF NOT EXISTS paused_ms BIGINT NOT NULL DEFAULT 0");
    await client.query("ALTER TABLE portfolio_trades ADD COLUMN IF NOT EXISTS admin_note TEXT NOT NULL DEFAULT ''");
    // Rebrand legacy stored settings to Recoverly.
    await client.query("UPDATE settings SET value = 'admin@recoverly.live' WHERE key = 'admin_email' AND value LIKE '%rescron%' OR key = 'admin_email' AND value LIKE '%vornexchain%'");
    await client.query("UPDATE settings SET value = 'Recoverly' WHERE key = 'company_name' AND value IN ('Rescron AI','Rescron','VornexChain','Cresti')");
    await client.query("UPDATE settings SET value = 'Recoverly - Crypto Trading Exchange' WHERE key = 'company_title' AND value NOT LIKE 'Recoverly - Crypto Trading Exchange%'");
    await client.query("UPDATE settings SET value = 'https://recoverly.live' WHERE key = 'company_home_url' AND (value LIKE '%vornexchain%' OR value LIKE '%rescron%' OR value LIKE '%cresti%')");
    await client.query(
      `UPDATE referral_levels SET bonus_name = CASE level
         WHEN 1 THEN 'First Spark Bonus'
         WHEN 2 THEN 'Momentum Surge Bonus'
         WHEN 3 THEN 'Vault Opener Bonus'
         WHEN 4 THEN 'Power Player Bonus'
         WHEN 5 THEN 'Legend Circle Bonus'
         ELSE name || ' Loyalty Bonus' END
       WHERE bonus_name = ''`,
    );
    await client.query("CREATE INDEX IF NOT EXISTS idx_loyalty_tasks_level ON loyalty_tasks(level, sort)");

    // Recoverly exchange enhancements: deposit proof, saved wallets, staking & cloud mining.
    await client.query("ALTER TABLE deposits ADD COLUMN IF NOT EXISTS proof_url TEXT NOT NULL DEFAULT ''");
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_wallets (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        label TEXT NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USDT',
        network TEXT NOT NULL DEFAULT 'TRC20',
        address TEXT NOT NULL,
        is_default BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_user_wallets_user ON user_wallets(user_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS staking_plans (
        id SERIAL PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        coin TEXT NOT NULL,
        apr NUMERIC(6,2) NOT NULL,
        daily_rate NUMERIC(6,2) NOT NULL,
        min_amount NUMERIC(16,2) NOT NULL DEFAULT 10,
        max_amount NUMERIC(16,2) NOT NULL DEFAULT 100000,
        lock_days INTEGER NOT NULL DEFAULT 30,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        sort INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS staking_positions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        plan_id INTEGER NOT NULL REFERENCES staking_plans(id),
        amount NUMERIC(16,2) NOT NULL,
        apr NUMERIC(6,2) NOT NULL,
        daily_rate NUMERIC(6,2) NOT NULL,
        earned NUMERIC(16,2) NOT NULL DEFAULT 0,
        last_accrued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ends_at TIMESTAMPTZ NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_staking_positions_user ON staking_positions(user_id, status);
      CREATE INDEX IF NOT EXISTS idx_staking_positions_due ON staking_positions(status, last_accrued_at);

      CREATE TABLE IF NOT EXISTS mining_plans (
        id SERIAL PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        coin TEXT NOT NULL,
        hashrate TEXT NOT NULL DEFAULT '',
        daily_rate NUMERIC(6,2) NOT NULL,
        min_amount NUMERIC(16,2) NOT NULL DEFAULT 10,
        max_amount NUMERIC(16,2) NOT NULL DEFAULT 100000,
        duration_days INTEGER NOT NULL DEFAULT 30,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        sort INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS mining_positions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        plan_id INTEGER NOT NULL REFERENCES mining_plans(id),
        amount NUMERIC(16,2) NOT NULL,
        daily_rate NUMERIC(6,2) NOT NULL,
        earned NUMERIC(16,2) NOT NULL DEFAULT 0,
        last_accrued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ends_at TIMESTAMPTZ NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_mining_positions_user ON mining_positions(user_id, status);
      CREATE INDEX IF NOT EXISTS idx_mining_positions_due ON mining_positions(status, last_accrued_at);
    `);

    const stakeCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM staking_plans");
    if (Number(stakeCount.rows[0].count) === 0) {
      const plans = [
        { slug: "usdt-flex", name: "USDT Flexible Vault", coin: "USDT", apr: 18.5, daily_rate: 0.05, min: 10, max: 100000, lock: 0, sort: 0 },
        { slug: "btc-stake", name: "Bitcoin Yield Pool", coin: "BTC", apr: 9.2, daily_rate: 0.025, min: 50, max: 50000, lock: 30, sort: 1 },
        { slug: "eth-stake", name: "Ethereum Validator Pool", coin: "ETH", apr: 12.4, daily_rate: 0.034, min: 50, max: 50000, lock: 30, sort: 2 },
        { slug: "sol-stake", name: "Solana SuperStake", coin: "SOL", apr: 21.0, daily_rate: 0.058, min: 25, max: 25000, lock: 14, sort: 3 },
      ];
      for (const p of plans) {
        await client.query(
          `INSERT INTO staking_plans (slug, name, coin, apr, daily_rate, min_amount, max_amount, lock_days, sort)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (slug) DO NOTHING`,
          [p.slug, p.name, p.coin, p.apr, p.daily_rate, p.min, p.max, p.lock, p.sort],
        );
      }
    }

    const mineCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM mining_plans");
    if (Number(mineCount.rows[0].count) === 0) {
      const plans = [
        { slug: "btc-hash-starter", name: "BTC Hash Starter", coin: "BTC", hashrate: "120 GH/s", daily_rate: 0.65, min: 20, max: 2000, days: 15, sort: 0 },
        { slug: "btc-hash-pro", name: "BTC Hash Pro", coin: "BTC", hashrate: "850 GH/s", daily_rate: 1.15, min: 200, max: 20000, days: 30, sort: 1 },
        { slug: "ltc-hash", name: "Litecube Cloud Rig", coin: "LTC", hashrate: "45 MH/s", daily_rate: 0.85, min: 50, max: 10000, days: 30, sort: 2 },
        { slug: "doge-hash", name: "DogeHash Turbo", coin: "DOGE", hashrate: "1.2 GH/s", daily_rate: 1.4, min: 100, max: 15000, days: 20, sort: 3 },
      ];
      for (const p of plans) {
        await client.query(
          `INSERT INTO mining_plans (slug, name, coin, hashrate, daily_rate, min_amount, max_amount, duration_days, sort)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (slug) DO NOTHING`,
          [p.slug, p.name, p.coin, p.hashrate, p.daily_rate, p.min, p.max, p.days, p.sort],
        );
      }
    }

    const botCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM bots");
    if (Number(botCount.rows[0].count) === 0) {
      for (const bot of DEFAULT_BOTS) {
        await client.query(
          `INSERT INTO bots (name, slug, tagline, daily_min, daily_max, min, max, duration, duration_type, color, logo)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           ON CONFLICT (slug) DO NOTHING`,
          [
            bot.name,
            bot.slug,
            bot.tagline,
            bot.daily_min,
            bot.daily_max,
            bot.min,
            bot.max,
            bot.duration,
            bot.duration_type,
            bot.color,
            bot.logo,
          ],
        );
      }
    }

    // Instrument registry (admin can enable/disable or feature markets).
    for (let i = 0; i < INSTRUMENTS.length; i += 1) {
      const inst = INSTRUMENTS[i];
      await client.query(
        `INSERT INTO instruments (symbol, enabled, featured, sort) VALUES ($1, TRUE, $2, $3)
         ON CONFLICT (symbol) DO NOTHING`,
        [inst.symbol, FEATURED.has(inst.symbol), i],
      );
    }

    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      await client.query("INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING", [key, value]);
    }
    if (process.env.ADMIN_EMAIL) {
      await client.query("UPDATE settings SET value = $1 WHERE key = 'admin_email'", [process.env.ADMIN_EMAIL.toLowerCase()]);
    }

    const pmCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM payment_methods");
    if (Number(pmCount.rows[0].count) === 0) {
      for (const direction of ["deposit", "withdrawal"] as const) {
        for (let i = 0; i < DEPOSIT_METHODS.length; i += 1) {
          const m = DEPOSIT_METHODS[i];
          await client.query(
            `INSERT INTO payment_methods
               (direction, category, processing, name, slug, currency, network, details, instructions,
                min_amount, max_amount, fee_pct, icon, auto_approve, status, sort)
             VALUES ($1,'crypto','manual',$2,$3,$4,$5,$6,$7,$8,100000,0,$9,FALSE,TRUE,$10)
             ON CONFLICT (direction, slug) DO NOTHING`,
            [
              direction,
              m.label,
              m.id,
              m.label.split(" ")[0],
              m.network,
              m.address,
              direction === "deposit"
                ? `Send the exact amount over ${m.network}. Your balance is credited once the transfer is confirmed.`
                : `Payouts are sent over ${m.network} after your request is processed.`,
              direction === "deposit" ? 10 : 20,
              m.icon,
              i,
            ],
          );
        }
      }
    }

    const levelCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM referral_levels");
    if (Number(levelCount.rows[0].count) === 0) {
      const levels = [
        { level: 1, name: "Trailblazer", min_referrals: 1, bonus_amount: 10, bonus_name: "First Spark Bonus", description: "Kick off your referral network." },
        { level: 2, name: "Builder", min_referrals: 3, bonus_amount: 35, bonus_name: "Momentum Surge Bonus", description: "Grow your circle of traders." },
        { level: 3, name: "Strategist", min_referrals: 5, bonus_amount: 75, bonus_name: "Vault Opener Bonus", description: "Unlock premium plan eligibility." },
        { level: 4, name: "Partner", min_referrals: 10, bonus_amount: 200, bonus_name: "Power Player Bonus", description: "Scale your network and rewards." },
        { level: 5, name: "Ambassador", min_referrals: 25, bonus_amount: 600, bonus_name: "Legend Circle Bonus", description: "Top-tier community leadership." },
      ];
      for (const l of levels) {
        await client.query(
          `INSERT INTO referral_levels (level, name, min_referrals, bonus_amount, bonus_name, description)
           VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (level) DO NOTHING`,
          [l.level, l.name, l.min_referrals, l.bonus_amount, l.bonus_name, l.description],
        );
      }
    }

    const taskCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM loyalty_tasks");
    if (Number(taskCount.rows[0].count) === 0) {
      const tasks = [
        { level: 1, title: "First Blood Deposit", description: "Complete your first deposit to light up your account.", task_type: "deposit_count", target_value: 1, sort: 0 },
        { level: 1, title: "Test the Tape", description: "Open your first market position.", task_type: "trade_count", target_value: 1, sort: 1 },
        { level: 2, title: "Put a Plan to Work", description: "Activate any feature plan.", task_type: "plan_count", target_value: 1, sort: 0 },
        { level: 2, title: "Triple Threat", description: "Open 3 market positions.", task_type: "trade_count", target_value: 3, sort: 1 },
        { level: 3, title: "Half-K Stack", description: "Fund $500 in completed deposits.", task_type: "deposit_total", target_value: 500, sort: 0 },
        { level: 3, title: "Wake the Portfolio", description: "Activate an Recoverly Bot.", task_type: "bot_count", target_value: 1, sort: 1 },
        { level: 3, title: "Market Reps", description: "Open 8 market positions.", task_type: "trade_count", target_value: 8, sort: 2 },
        { level: 4, title: "Two-K War Chest", description: "Fund $2,000 in completed deposits.", task_type: "deposit_total", target_value: 2000, sort: 0 },
        { level: 4, title: "Double Down", description: "Activate 2 feature plans.", task_type: "plan_count", target_value: 2, sort: 1 },
        { level: 4, title: "Squad Builder", description: "Invite 2 traders who join with your link.", task_type: "referral_count", target_value: 2, sort: 2 },
        { level: 5, title: "Ten-K Treasury", description: "Fund $10,000 in completed deposits.", task_type: "deposit_total", target_value: 10000, sort: 0 },
        { level: 5, title: "Veteran Trader", description: "Open 25 market positions.", task_type: "trade_count", target_value: 25, sort: 1 },
        { level: 5, title: "Bot Fleet", description: "Activate 3 Recoverly Bots.", task_type: "bot_count", target_value: 3, sort: 2 },
      ];
      for (const t of tasks) {
        await client.query(
          `INSERT INTO loyalty_tasks (level, title, description, task_type, target_value, sort)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [t.level, t.title, t.description, t.task_type, t.target_value, t.sort],
        );
      }
    }

    const ruleCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM bonus_rules");
    if (Number(ruleCount.rows[0].count) === 0) {
      const rules = [
        { name: "Welcome activation reward", feature_slug: "all", trigger_event: "plan_activation", reward_type: "fixed", amount: 10, percentage: 0, description: "Credited when you activate any feature plan." },
        { name: "Recoverly Bot launch reward", feature_slug: "ai-bots", trigger_event: "bot_activation", reward_type: "fixed", amount: 15, percentage: 0, description: "Credited on your first Recoverly Bot activation." },
        { name: "First deposit bonus", feature_slug: "all", trigger_event: "first_deposit", reward_type: "fixed", amount: 10, percentage: 0, description: "Credited after your first approved deposit." },
      ];
      for (const r of rules) {
        await client.query(
          `INSERT INTO bonus_rules (name, feature_slug, trigger_event, reward_type, amount, percentage, description)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [r.name, r.feature_slug, r.trigger_event, r.reward_type, r.amount, r.percentage, r.description],
        );
      }
    }

    const planCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM plans");
    if (Number(planCount.rows[0].count) === 0) {
      for (const f of FEATURES) {
        const tiers = [
          { suffix: "Starter", amount_type: "range", min_amount: 100, max_amount: 999, fixed_amount: 0, daily_min: 1.2, daily_max: 2.4, unlock_level: 0, payout_frequency: "daily" },
          { suffix: "Pro", amount_type: "fixed", min_amount: 0, max_amount: 0, fixed_amount: 1500, daily_min: 2.0, daily_max: 3.6, unlock_level: 1, payout_frequency: "weekly" },
          { suffix: "Elite", amount_type: "range", min_amount: 5000, max_amount: 25000, fixed_amount: 0, daily_min: 3.0, daily_max: 5.2, unlock_level: 2, payout_frequency: "monthly" },
        ];
        for (const t of tiers) {
          await client.query(
            `INSERT INTO plans (feature_slug, name, tagline, description, amount_type, min_amount, max_amount, fixed_amount,
                                duration, daily_min, daily_max, required_referral_level, unlock_level, payout_frequency, icon)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,30,$9,$10,0,$11,$12,'')`,
            [
              f.slug,
              `${f.name} ${t.suffix}`,
              `${t.amount_type === "fixed" ? "Fixed allocation" : "Flexible allocation"} · ${f.badge}`,
              `Dedicated ${f.name.toLowerCase()} allocation with returns paid out on the plan schedule and full capital returned at cycle end.`,
              t.amount_type,
              t.min_amount,
              t.max_amount,
              t.fixed_amount,
              t.daily_min,
              t.daily_max,
              t.unlock_level,
              t.payout_frequency,
            ],
          );
        }
      }
    }

    // Trade sector registry + default sector plans for sectors that have none yet.
    for (const sector of TRADE_SECTORS) {
      await client.query(
        `INSERT INTO sector_settings (slug, name, tagline, description, min_level, status)
         VALUES ($1,$2,$3,$4,$5,TRUE) ON CONFLICT (slug) DO NOTHING`,
        [sector.slug, sector.name, sector.tagline, sector.description, sector.minLevel],
      );
      const existing = await client.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM plans WHERE feature_slug = $1",
        [sector.slug],
      );
      if (Number(existing.rows[0].count) === 0) {
        for (const plan of sector.plans) {
          await client.query(
            `INSERT INTO plans (feature_slug, name, tagline, description, amount_type, min_amount, max_amount, fixed_amount,
                                duration, daily_min, daily_max, required_referral_level, unlock_level, payout_frequency, icon)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,0,$12,$13,'')`,
            [
              sector.slug,
              `${sector.name} ${plan.suffix}`,
              `${plan.suffix} allocation · ${sector.badge}${plan.recommended ? " · Recommended" : ""}`,
              `Managed ${sector.name.toLowerCase()} allocation with returns credited on the ${plan.payout_frequency} schedule and full capital returned at cycle end.`,
              plan.amount_type,
              plan.min_amount,
              plan.max_amount,
              plan.fixed_amount,
              plan.duration,
              plan.daily_min,
              plan.daily_max,
              plan.unlock_level,
              plan.payout_frequency,
            ],
          );
        }
      }
    }

    const faqCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM faqs");
    if (Number(faqCount.rows[0].count) === 0) {
      const faqs = [
        { question: "How do I open an account and start trading?", category: "Getting started", answer: "Register with your name, username, email and password. Once signed in you can fund your balance, explore auto trading plans, or open live positions in the trading terminal." },
        { question: "What is the difference between auto trading plans and the trading terminal?", category: "Plans", answer: "Auto trading plans are managed allocations that earn on a fixed schedule with capital returned at cycle end. The terminal lets you open, monitor and close your own long or short positions in real time." },
        { question: "How are plan profits paid out?", category: "Plans", answer: "Each plan has a payout frequency — daily, weekly or monthly. Earnings accumulate and are credited automatically to your available balance on that schedule. Your original capital returns when the plan cycle completes." },
        { question: "How do loyalty levels and plan access work?", category: "Loyalty", answer: "Loyalty levels are earned by activating plans, completing missions or growing your referral network. Some sectors and plans require a minimum level before they unlock — the required level is shown on every plan card." },
        { question: "How do the Forex, Margin and Futures trade accounts work?", category: "Trade Portfolio", answer: "Activate a trade account for the type of trading you prefer in Trade Portfolio. Each terminal is tailored to its market: Forex uses currency pairs and lots, Margin uses multi-asset leverage, and Futures uses contracts. Trades run for the duration you select, earn profit while active, and settle automatically with the admin fee deducted." },
        { question: "What is the trade fee on portfolio trades?", category: "Trade Portfolio", answer: "The fee is a percentage of your trade amount set by the platform and is shown on the order ticket before you confirm. It is deducted from the total payout when the trade ends." },
        { question: "Why is KYC verification required?", category: "Verification", answer: "KYC protects your account and unlocks features such as higher limits and the Ambassador programme. Some features may be restricted until your identity is verified." },
        { question: "How does the fund recovery request work?", category: "Fund Recovery", answer: "Submit details of your loss with dates and amounts. After review, you pay the data-mining fee shown in the instructions. Once confirmed, our cloud data-mining team traces the assets and you can follow every step from your dashboard." },
        { question: "How do referrals and bonuses work?", category: "Referrals", answer: "Share your referral code. When someone joins with your code you earn referral commission, climb loyalty levels and unlock named loyalty bonuses. Bonuses can be transferred to your available balance." },
        { question: "How do I withdraw my funds?", category: "Wallet", answer: "Open Withdrawals from your dashboard, choose a payout method, enter the amount and destination details, and submit. You can track the status and history in the same page." },
        { question: "Is my account secure?", category: "Security", answer: "Sessions use signed HTTP-only cookies, passwords are hashed, and every sensitive change triggers a notification and email alert. Enable KYC and use a strong unique password for extra protection." },
        { question: "How do I contact support?", category: "Support", answer: "Use the Help & Support page to open a ticket. Our team replies in your notifications and by email." },
      ];
      for (let i = 0; i < faqs.length; i += 1) {
        const f = faqs[i];
        await client.query(
          "INSERT INTO faqs (question, answer, category, sort, status, show_on_site) VALUES ($1,$2,$3,$4,TRUE,$5)",
          [f.question, f.answer, f.category, i, i < 4],
        );
      }
    }

    // Extended FAQ set (public /faqs page only). Seeded once, then fully manageable from Admin → FAQs.
    const extraFaqFlag = await client.query<{ value: string }>(
      "SELECT value FROM settings WHERE key = 'faqs_extra_seeded'",
    );
    if (extraFaqFlag.rows[0]?.value !== "true") {
      await client.query(
        `INSERT INTO faqs (question, answer, category, sort, status, show_on_site)
         SELECT t.question, t.answer, t.category, t.sort, TRUE, FALSE
         FROM unnest($1::text[], $2::text[], $3::text[], $4::int[]) AS t(question, answer, category, sort)
         WHERE NOT EXISTS (SELECT 1 FROM faqs f WHERE f.question = t.question)`,
        [
          EXTRA_FAQS.map((f) => f.question),
          EXTRA_FAQS.map((f) => f.answer),
          EXTRA_FAQS.map((f) => f.category),
          EXTRA_FAQS.map((_, i) => 100 + i),
        ],
      );
      await client.query(
        "INSERT INTO settings (key, value) VALUES ('faqs_extra_seeded','true') ON CONFLICT (key) DO UPDATE SET value = 'true'",
      );
    }

    const postCount = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM blog_posts");
    if (Number(postCount.rows[0].count) === 0) {
      const posts = [
        {
          slug: "introducing-recoverly-bots",
          title: "Introducing Recoverly Bots: managed strategies for every market",
          excerpt: "Our managed portfolio engine is now called Recoverly Bots — same automated cycles, clearer name, more strategies.",
          content: "Recoverly Bots are managed strategies that work for you around the clock. Each bot has its own return band, cycle length and minimum allocation, and its earnings are credited on schedule with your capital returned at the end of the cycle.\n\nExplore the Recoverly Bots page from your dashboard to compare strategies, check which loyalty level unlocks them, and activate in a few clicks.",
          cover_image: "/brand/hero/hero-pro.jpg",
        },
        {
          slug: "trade-portfolio-forex-margin-futures",
          title: "Trade Portfolio: Forex, Margin and Futures terminals are live",
          excerpt: "Activate a trade account, pick your duration and let the terminal manage the trade from entry to settlement.",
          content: "Trade Portfolio gives you three dedicated terminals. Forex Trading focuses on major currency pairs with pip-level pricing. Margin Trading offers multi-asset leverage across stocks, crypto and commodities. Futures Trading lets you trade index, energy and metal contracts.\n\nEvery trade runs for a duration you choose — from 5 minutes to several days — and settles automatically, crediting your capital and profit with the platform fee deducted.",
          cover_image: "/brand/hero/hero-global.jpg",
        },
        {
          slug: "loyalty-levels-and-plan-unlocks",
          title: "How loyalty levels unlock premium trade sectors",
          excerpt: "Complete missions, activate plans or grow your network to unlock higher tiers across every trade sector.",
          content: "Loyalty levels reward activity. Every plan shows the level it unlocks, and some sectors such as Gaming & Esports, Arts & Collectibles and Business & Startups require level 1 or 2 before their plans become available.\n\nHead to Referrals to see your mission board, track your progress and claim named loyalty bonuses as each level opens.",
          cover_image: "/brand/hero/hero-profit.jpg",
        },
      ];
      for (const post of posts) {
        await client.query(
          "INSERT INTO blog_posts (slug, title, excerpt, content, cover_image, status, published_at) VALUES ($1,$2,$3,$4,$5,'published',NOW()) ON CONFLICT (slug) DO NOTHING",
          [post.slug, post.title, post.excerpt, post.content, post.cover_image],
        );
      }
    }

    const taskCountAmb = await client.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM ambassador_tasks");
    if (Number(taskCountAmb.rows[0].count) === 0) {
      const tasks = [
        { title: "Bring 5 new traders", description: "Invite five people who complete registration with your link.", metric: "referrals", target_value: 5, reward: "+2% commission boost", sort: 0 },
        { title: "Grow community activity", description: "Share three official posts in your community channels.", metric: "shares", target_value: 3, reward: "Priority support", sort: 1 },
        { title: "Activate a growth plan", description: "Keep an active plan running for the month.", metric: "plans", target_value: 1, reward: "Early product access", sort: 2 },
        { title: "Host one AMA or livestream", description: "Represent Recoverly in a live session with your audience.", metric: "events", target_value: 1, reward: "Featured ambassador", sort: 3 },
      ];
      for (const t of tasks) {
        await client.query(
          "INSERT INTO ambassador_tasks (title, description, metric, target_value, reward, sort) VALUES ($1,$2,$3,$4,$5,$6)",
          [t.title, t.description, t.metric, t.target_value, t.reward, t.sort],
        );
      }
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function ensureDb(): Promise<void> {
  if (!g.ready) {
    g.ready = initSchema().catch((err) => {
      g.ready = undefined;
      throw err;
    });
  }
  await g.ready;
}

export async function sql<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<QueryResult<T>> {
  await ensureDb();
  return getPool().query<T>(text, params);
}

export async function withTransaction<T>(fn: (client: import("pg").PoolClient) => Promise<T>): Promise<T> {
  await ensureDb();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
