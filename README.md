# Recoverly — Crypto Trading Exchange & Daily Yield Platform

[![CI](https://github.com/extb6/Cresti/actions/workflows/ci.yml/badge.svg)](https://github.com/extb6/Cresti/actions/workflows/ci.yml)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/extb6/Cresti)

![Recoverly landing page](docs/landing.png)


A modern **Next.js 15 (App Router) + TypeScript + Neon Postgres** crypto trading exchange built under the **Recoverly** brand (`recoverly.live`) with a deep emerald-to-navy gradient dark theme, 3D glossy wordmark and app icon. Built to run on **GitHub** and deploy on **Vercel** as a single full-stack app.

## Recoverly highlights
- **Five dedicated trading desks** — `/app/trade/futures`, `/margin`, `/forex`, `/bonds`, `/etf`, plus the full multi-market terminal at `/app/trade`.
- **Daily percentage income** — crypto staking pools (`/app/staking`), cloud mining contracts (`/app/mining`), automated bots and managed yield plans with automatic daily accrual.
- **KYC-gated security** — verified identity required by default for trading and withdrawals; admins choose exactly which features unverified users can access (`/admin/kyc`).
- **Proof-backed deposits** — users upload a payment receipt before submitting any deposit; admins review the proof in `/admin/deposits`.
- **Saved withdrawal wallets** — users store preferred addresses by asset/network or paste a one-time destination (`/app/wallets`, `/app/withdrawals`).
- **Admin live chat widget** — paste any widget embed code or configure a Smartsupp key in `/admin/live-chat`; rendered on public pages and the user dashboard, never in admin.
- **Exchange pages** — `/earn`, `/staking`, `/mining`, `/calculator`, `/convert`, `/fees`, `/security`, `/academy`, `/markets`.

> ⚠️ **Demo software.** Trading profits are simulated by the app's own logic. It is not connected to a real exchange or payment processor. Do not use it to solicit real funds.

---

## What changed from the PHP script

| Original (Laravel) | This build |
| --- | --- |
| PHP 8 + Laravel 10 + Blade + MySQL | Next.js 15 App Router + TypeScript + Tailwind CSS |
| MySQL (`database.sql` dump) | **Neon Postgres** (serverless, `pg` driver, auto-migrated on first request) |
| Laravel auth, sessions, CSRF | Signed HTTP-only JWT cookies (`jose`) + bcrypt password hashing |
| PHP cron for bot profits | `/api/cron/accrue` route + Vercel Cron (daily) |
| Blade admin & user views | Neon-themed responsive dashboard + admin panel |
| Manual server hosting | Vercel-ready (`vercel.json`, serverless-safe DB pooling, CI workflow) |

## Features

### Public site
- **Landing page** — animated hero terminal, live market ticker, AI signal feed, portfolio cards, FAQ, Recoverly logo + preloader.
- **Feature pages** (`/features` + 10 dedicated pages) — Stocks & ETFs, Crypto Assets, Fixed Income, Commodities, Stocks, Bonds, ETFs, Futures Trading, Margin Trading, Forex Trading. Each has a full explanation, workflow, specs and an **interactive animated simulator**.
- **Market board** (`/markets`, `/markets/[slug]`) — filter 40+ instruments across 7 asset classes, live chart with 5 ranges, key statistics, 24h range strip, related markets.

### Trading (user side)
- **Trading terminal** (`/app/trade`, `/app/trade/[slug]`) — pick any market, long or short with 1x–30x isolated margin, live chart, order ticket with notional/units/fee/liquidation preview, live P&L polling, close single or all positions, full trade history.
- **Asset classes & products** — Stocks, ETFs, Bonds (Fixed Income), Commodities, Crypto, Forex and Futures. Product label and leverage caps follow the asset class (bonds 3x, stocks/ETFs 5x, others up to instrument max).
- **Portfolio** (`/app/portfolio`) — account value, allocation by asset class, open exposure, realized/unrealized P&L and win rate.

### AI portfolios & wallet
- **Accounts** — register / login / logout, referral codes, profile editing, password change, optional KYC submission.
- **AI bots** — 3 seeded portfolios (Nova, Pulse, Apex) with configurable capital ranges and durations.
- **Daily profit engine** — accrues once per 24h per position, logs `bot_histories` + `transactions`, runs on page load, on "Sync profits", and via Vercel Cron.
- **Wallet** — crypto deposits (USDT/BTC/ETH/USDC), withdrawal requests, internal P2P transfers, full transaction ledger.

### Dashboard shell & notifications
- **Sticky top navbar** — brand favicon on the left; notification bell, profile dropdown (profile, settings, security, help, admin switch, log out) and a menu toggle button at the far right.
- **Popout sidebar** — toggle reveals all user menu items with icons and an expandable **Settings** submenu (Profile & KYC, Security, Notifications, Preferences, Appearance, Help & Support).
- **Mobile quick bar** — sticky bottom bar on mobile with 5 essential destinations; hidden on desktop.
- **Notifications** — automatic events for registration, deposits/withdrawals and approvals, transfers, trades/liquidations, AI payouts, password changes, KYC, support tickets and admin broadcasts. Bell dropdown with unread badge, mark-all-read, 20s live polling, full detail popup and a `/app/notifications` center.
- **Settings** (`/app/settings`) — profile, security, alert preferences, trading defaults, appearance (compact mode) and KYC.
- **Help & support** (`/app/help`) — FAQ and support tickets with admin replies delivered as notifications.

### Admin panel (`/admin`)
- **Same sticky navbar + popout sidebar** with notifications, profile menu and mobile quick bar.
- **Available balance card** — platform balance with quick-access buttons for deposits, payouts, trading desk, users, broadcasts and user-end controls.
- **User management** (`/admin/users`) — credit/debit balances, approve KYC, suspend/activate accounts, send direct notifications.
- **Broadcasts** (`/admin/notifications`) — send targeted or all-user alerts.
- **User-end controls** (`/admin/controls`) — maintenance mode, signup/trading/deposits/withdrawals/bots/referrals switches, announcement banner and support email, applied instantly with no redeploy.
- **Support tickets** (`/admin/support`) — reply to tickets and notify users.
- **Overview** — approve/reject deposits and withdrawals, toggle and create bots, view users and recent activity.
- **Trading desk** (`/admin/trading`) — live book of every open position across users with notional, margin and unrealized P&L; force-close any position.
- **Markets** (`/admin/markets`) — open/close individual instruments and toggle featured markets; closed markets are blocked from new orders immediately.
- **Settings** (`/admin/settings`) — trading fee, minimum margin, deposit/withdrawal minimums and fees, stored in Postgres and applied instantly without redeploy.

### Live chat — AI assistant + human agents
- **Visitor widget** on the public site and user dashboard — AI assistant grounded in a 56-article public knowledge base plus live platform data (fees, limits, plans, bots, staking, mining, payment methods, referrals), 80+ languages with automatic translation, quick replies, human handoff, email capture and typing indicators. It never mentions admin tools or staff-only screens.
- **Connect any website in one line** — first-run starts at `/admin/setup`; in **Admin → Live Chat → Connect Website** add a company website, copy the generated `<script>` tag and paste it before `</head>`. The widget then loads and runs automatically on that website, with visitors and chats tracked per connected site.
- **Agent workspace** (`/agent`) — installable WhatsApp-style PWA with conversation queue, live visitor insights (location, device, page journey, time on site), internal notes, canned replies, AI reply assistant, presence toggle and real-time alerts.
- **Admin console** (`/admin/live-chat`) — live inbox with takeover/reassign, agent account CRUD + presence/activity, widget & AI settings with live preview, page display rules, and knowledge base management.
- **Background push** — Web Push (VAPID) to installed apps and browsers plus periodic background sync, sound and desktop notifications.

![Trading terminal](docs/trade.png)

## Tech stack

- [Next.js 15](https://nextjs.org) · React 19 · TypeScript
- [Tailwind CSS 3](https://tailwindcss.com) with a custom neon design system
- [Neon Postgres](https://neon.tech) via `pg` (works with any Postgres, including local)
- `jose` (JWT sessions) · `bcryptjs` · `lucide-react`
- `web-push` (VAPID Web Push for the agent PWA) · `pg`
- GitHub Actions CI · Vercel Cron

---

## Quick start (local)

```bash
npm install
cp .env.example .env.local   # then edit values
npm run dev                  # http://localhost:3000
```

You need a Postgres database. Either:

**Option A — Neon (recommended, same as production)**
1. Create a free project at <https://neon.tech>.
2. Copy the **pooled** connection string into `DATABASE_URL` (it ends with `-pooler...` and `?sslmode=require`).

**Option B — local Postgres**
```bash
createdb recoverly
export DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/recoverly
```

The schema is created automatically on first request (`src/lib/db.ts`), together with the seeded bots, plans and platform settings. No default admin or demo accounts are created.

### First admin setup

There are no seeded admin or demo accounts. On a fresh database, visit **`/admin/setup`** to create the first administrator account. The setup page is available only once — as soon as an admin exists it locks and redirects to **`/admin/login`**.

Admin sign-in lives at `/admin/login`, separate from the user auth pages. If the admin password is forgotten, use **`/admin/forgot-password`** to request a single-use reset link by email (valid for 60 minutes), or change the password from **Admin → Settings → Admin password** while signed in.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Neon Postgres pooled connection string (or local Postgres URL) |
| `JWT_SECRET` | ✅ | Long random string used to sign session cookies (`openssl rand -base64 32`) |
| `ADMIN_EMAIL` | – | Operations inbox for admin email notifications (default `admin@recoverly.live`) |
| `CRON_SECRET` | – | If set, Vercel Cron must send `Authorization: Bearer <CRON_SECRET>` to `/api/cron/accrue` |
| `CHAT_AI_API_KEY` | – | Optional OpenAI-compatible key for natural-language live chat replies (alias: `OPENAI_API_KEY`). Without it the built-in knowledge engine answers instead |
| `CHAT_AI_MODEL` | – | Model for the optional LLM (default `gpt-4o-mini`; can also be overridden per widget in Admin → Live Chat → Widget & AI) |
| `CHAT_AI_BASE_URL` | – | OpenAI-compatible base URL (default `https://api.openai.com/v1`) |
| `VAPID_SUBJECT` | – | Contact for Web Push VAPID, e.g. `mailto:support@recoverly.live` (VAPID keys are generated automatically and stored in settings) |

## Live chat — AI assistant, agent app & admin console

The live chat stack lives in `src/lib/chat/` (server logic), `src/components/chat/` (widget, agent app, admin console), `src/app/api/chat/` (APIs), `src/app/agent/` (agent workspace) and `src/app/admin/(dashboard)/live-chat/` (admin console). All `chat_*` tables are created automatically on first request by `src/lib/db.ts`.

### Visitor widget
- Mounted once in `src/app/layout.tsx` and shown according to **Admin → Live Chat → Pages & Display** (public site / user dashboard switches, everywhere / include / exclude modes, custom paths with `/*` wildcards). Admin, agent and API routes are always excluded.
- 80+ languages: visitors pick a language and the widget translates UI microcopy, AI replies and agent messages; incoming messages are translated to English for agents. Switching language re-translates the recent conversation.
- AI replies come from `src/lib/chat/ai.ts`: greeting/thanks detection, signed-in customer account answers (own data only), budget-based plan suggestions, knowledge-base retrieval over built-in + custom articles, then an optional LLM call (`CHAT_AI_API_KEY` / `OPENAI_API_KEY`) with a strict visitor-safe system prompt. If the provider is unavailable it falls back to the deterministic engine.
- Handoff: visitors can ask for a human at any time, and repeated unanswered questions trigger an automatic handoff after `autoHandoffAfter` (1–6) fallbacks. The chat moves to the agent waiting queue and agents are alerted.
- Internal notes, staff names and admin tooling are never returned to the widget; AI replies are sanitised so links only point to internal `/paths` or `mailto:`.

### Connecting a website (one-line embed)
1. **First run** — on a fresh install the home page redirects to `/admin/setup` (one-time, locks itself once an admin exists). After creating the admin account and signing in, the console opens on **Live Chat → Connect Website**.
2. **Connect** — enter a website name and address (e.g. `Acme Store`, `https://www.acme.com`). The domain is normalised and the site gets its own public key (`rc_live_…`).
3. **Copy the code** — the card shows the snippet to paste before the closing `</head>` tag on the company website:
   ```html
   <script src="https://YOUR-CHAT-HOST/embed.js" data-site="rc_live_…" async></script>
   ```
4. **It runs automatically** — no other code is needed. `public/embed.js` (served at `/embed.js`) injects a small transparent iframe that loads `/embed/<siteKey>` (`src/app/embed/[key]/page.tsx` + `src/components/chat/EmbedChat.tsx`), which reuses the full visitor widget in embed mode: launcher bubble → panel, AI replies, translation, handoff, email capture, page tracking and quick replies. The iframe resizes itself via `postMessage` (launcher ↔ 404×680 panel, full-width on mobile), is transparent over any website design, and follows SPA navigations (`pushState`/`popstate`) so page journeys stay accurate. Host pages can call `RecoverlyChat.open()`, `.close()` or `.toggle()`.
5. **Per-site control** — each connected website can be paused (the loader removes the iframe immediately) or removed. Visitors and conversations store `site_id`, so the agent workspace shows the connected website name in the thread header and visitor insights, and the admin list shows live visitors and chat counts per site. An unknown or paused key renders nothing. The widget uses the global appearance/AI/knowledge settings and never appears on the admin console, agent workspace or embed routes themselves.
6. **Where it works** — any HTML site, WordPress (theme `header.php` or a header/footer plugin), Shopify (`theme.liquid`), Wix/Webflow custom code, React/Next.js (`<head>`), etc. Installation hints are shown in the admin tab.

### Agent workspace (`/agent`)
- Sign in at `/login` with an agent or admin account — agents are redirected to `/agent` (and away from `/user`/admin pages). The workspace is a client app (`src/components/chat/AgentApp.tsx`) backed by `/api/chat/agent/*`.
- **Chats** tab: queue sorted waiting → assigned → AI, filters (All / Waiting / Mine / Unassigned / AI / Resolved), search, unread badges, typing and online indicators. Open a chat to read the full history with original text alongside translations, claim/take over, reply (auto-translated to the visitor), add internal notes, insert canned replies, use the **AI Reply Assistant** (suggest / improve draft / clarity check / translate), return to AI, send to the waiting queue, resolve/reopen, and assign to another agent (admins).
- **Visitors** tab: everyone online or seen in the last 24h with current page, location, device, visit count and conversation status. **Alerts** tab: recent events and team activity. **Team** tab (admins): presence, active chats, resolved today and replies for every agent.
- **Visitor insights** drawer: identity, live time tracking (on site / this visit / this page), first seen, last active, returned/left, location with map link, device/browser/OS/IP (copyable), landing page, referrer, full navigation history grouped by visit and a visit list.
- **Presence**: Online/Away toggle; the server marks agents offline after ~75 seconds without a sync, and closes stale visitor sessions after ~35 seconds.
- **Notifications**: in-app toasts with sound, desktop notifications (Notification API) and Web Push. The settings drawer lets each agent enable/disable push per device, choose which events alert them (new messages, handoffs, new/returning visitors, navigation, sound), send a test notification, install the app and sign out.

### Agent PWA & background notifications
- `public/agent-sw.js` is the service worker (registered as `/agent-sw.js`) and `/api/chat/agent/manifest` is the web app manifest (`start_url: /agent`, standalone, shortcuts for Chats / Visitors / Alerts). Use “Install app” in the header or browser menu; on iOS/iPadOS use Share → Add to Home Screen.
- Push uses `web-push` with VAPID keys generated automatically on first use and stored in settings (`live_chat_vapid_public` / `live_chat_vapid_private`). `VAPID_SUBJECT` optionally sets the contact. Subscriptions live in `chat_push_subscriptions` with per-event preferences; expired endpoints (404/410) are removed automatically.
- Foreground polling (`/api/chat/agent/sync` every 4s, open conversation every ~2.6s) pauses when the tab is hidden; Web Push + the service worker’s `periodicsync` pulse cover background alerts. Notification clicks focus an open `/agent` tab and deep-link to `?chat=<id>`.

### Admin console (`/admin/live-chat`)
- **Inbox & Monitor** — the same agent workspace embedded for admins, including team presence, alerts, takeover, reassign and internal notes. It keeps polling while you use the other tabs.
- **Connect Website** — add/manage connected websites, copy each site's embed code, pause/activate, edit or remove a site, and follow install instructions with live visitor/chat counts per site (see “Connecting a website” above).
- **Team & Agents** — create agent or admin accounts (name, username, email, temporary password, role), edit, suspend/activate (signs the agent out of all devices and removes push subscriptions), delete agents (open chats return to the waiting queue), and review the team activity log.
- **Widget & AI** — widget name, tagline, company name, launcher text/position, accent colours, icon, welcome/greeting/offline messages, AI name/role/avatar/tone/model, auto-handoff threshold, quick replies, typing toggles, team alert switches and push master switch, with a live widget preview.
- **Pages & Display** — enable/disable the widget, public site and user dashboard switches, display mode, per-page checkboxes for public and dashboard routes, and custom path rules.
- **Knowledge Base** — browse the read-only built-in answers, and create/edit/delete custom articles (title, category, question, keywords, answer, links, active flag, sort order). Changes apply to new AI replies immediately.

### Privacy & safety notes
- Visitor tracking stores IP, approximate geo (from CDN headers or `ipwho.is`), device/browser/OS, referrer, landing page and page journey to help agents. Displayed IPs can be masked; only agents/admins can read visitor profiles.
- The AI system prompt forbids revealing admin/back-office tools, other customers, or internal procedures, and forbids promising returns. The built-in knowledge base contains public information only.
- Agent APIs require an agent/admin session; admins-only endpoints (settings, knowledge, agent CRUD, reassign) verify the admin role server-side. Suspended agents are rejected by `getSessionUser`/`getAgentUser`.


## Deploy to Vercel

1. Push this repo to GitHub (already wired for CI via `.github/workflows/ci.yml`).
2. In Vercel: **Add New → Project → Import** the repository.
3. Add a database: **Storage → Create Database → Neon** (Vercel Marketplace). This automatically injects `DATABASE_URL` into the project.
   - Or create the database at <https://neon.tech> and paste the pooled URL manually.
4. Add environment variables: `JWT_SECRET`, and optionally `ADMIN_EMAIL`, `CRON_SECRET`, plus `RESEND_API_KEY` or SMTP settings for email delivery.
5. Deploy. The schema seeds itself on the first request.

Or from the CLI:

```bash
npm i -g vercel
vercel link
vercel env add DATABASE_URL production
vercel env add JWT_SECRET production
vercel --prod
```

`vercel.json` registers a daily cron (`5 0 * * *` UTC) that hits `/api/cron/accrue`. On the Vercel Hobby plan, daily cron is supported; set `CRON_SECRET` and Vercel will send it as a Bearer token automatically when configured via Project Settings → Cron Jobs (or remove the secret check for public cron).

## Project structure

```
src/
  app/
    page.tsx                 # Neon landing page
    login/, register/        # Auth pages
    features/, features/[slug]  # Feature index + 10 interactive feature pages
    markets/, markets/[slug]    # Market board + instrument detail
    app/                     # Authenticated dashboard (layout + pages)
      page.tsx               # Overview: stats, profit chart, positions, transactions
      trade/, trade/[slug]   # Multi-asset trading terminal
      portfolio/             # Allocation, exposure, realized P&L
      bots/                  # Activate & manage AI bots
      deposits/, withdrawals/, transactions/, transfers/, referrals/, profile/
    admin/                   # Admin panel: overview, trading, markets, settings
      (dashboard)/live-chat/ # Live chat admin console (inbox, team, widget, pages, knowledge)
    agent/                   # Agent workspace (WhatsApp-style PWA, requires agent/admin role)
    embed/[key]/             # Public embeddable widget document (loaded in the iframe on connected websites)
    actions/                 # Server Actions (auth, bots, wallet, trade, profile, admin)
    api/chat/                # Live chat APIs: widget/*, agent/*, admin/* (incl. sites), push/*
    api/markets/             # Live quote feed
    api/markets/history/     # Chart history per symbol/range
    api/health/              # GET /api/health — DB connectivity check
    api/cron/accrue/         # GET /api/cron/accrue — daily profit accrual (cron)
  components/                # Site, app, markets, features and admin UI components
    chat/                    # LiveChatWidget, AgentApp, AgentThread, AgentVisitorPanel, AgentAiAssist, admin/* tabs
  public/agent-sw.js         # Service worker for push notifications, background pulse and deep links
  public/embed.js            # One-line loader script for connected websites (creates/resizes the chat iframe)
  lib/
    chat/                    # Live chat: service, agent-service, admin-service, sites, ai, assist, knowledge-base, facts, translate, events, settings, pages
    db.ts                    # Neon/pg pool, schema bootstrap + seed
    auth.ts                  # JWT sessions, bcrypt, route guards
    profit.ts                # Daily accrual engine
    instruments.ts           # 40+ instruments across 7 asset classes
    market.ts, quotes.ts     # Simulated price engine + enabled-market filter
    trade.ts, products.ts    # Positions, P&L, liquidation, leverage caps
    settings.ts              # DB-backed platform settings
    features.ts              # Feature page content model
    market.ts, format.ts, types.ts
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start dev server on `0.0.0.0:3000` |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run typecheck` | TypeScript check (used by CI) |

## Security notes

- Passwords are hashed with bcrypt (cost 10); sessions use `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies signed with HS256.
- All balance-changing actions run inside SQL transactions with `SELECT ... FOR UPDATE` row locks.
- Never commit `.env.local`; rotate `JWT_SECRET` and admin credentials before going live.
- The deposit addresses are **placeholders for demo purposes** — replace them with real wallet infrastructure before accepting funds.
- Market prices, P&L and settlement in the trading terminal are **simulated** by `src/lib/market.ts`; no real orders are routed to an exchange.

## Transfers, bonuses, referrals, plans & email flow

- **Internal transfers** (`/app/transfers`, `/admin/transfers`, `/admin/settings`): admin configures percentage + fixed fee, minimum, maximum and 24-hour per-user limit. Transfers are restricted to active trader accounts; both parties receive an app notification and a branded email.
- **Bonuses** (`/app/bonuses`, `/admin/bonuses`): admin defines bonus rules per feature (or all features) with fixed or percentage rewards triggered by plan activation, AI portfolio activation, first/any approved deposit, referral signup or trade profit. Rewards accumulate in `users.bonus_balance` and can be transferred to `users.balance` at any time.
- **Referrals** (`/app/referrals`, `/admin/referrals`): admin sets referral levels, thresholds, level bonuses and first-deposit commission. Users see their level ladder, multi-level referral tree and referral earnings with one-click transfer to available balance.
- **Feature plans** (`/app/plans`, `/admin/plans`): every feature has range (`min`–`max`) or fixed (single amount) plans, custom uploaded icon/image, duration, daily returns and an optional referral-level unlock requirement. AI bots support the same icon upload and level gating. Activation, earnings and cycle-end events trigger notifications and emails.
- **Email flow** (`/admin/emails`): 58 premium, responsive, inline-CSS templates with the Recoverly logo header, preheader text and a branded referral banner showing live commission and level-bonus amounts. The welcome email introduces the company, features, a "start with little capital" guide and four low-entry plans that deep-link to `/plans?plan=<id>`. Covers referrals, deposits, withdrawals, transfers, plans, Recoverly Bots, trade portfolio, spot positions, bonuses, security (including login alerts), KYC, support, fund recovery, Ambassador tasks and announcements. Deposit and withdrawal requests email the operations inbox *and* send the member a receipt. Delivery uses Resend first with automatic SMTP fallback (Nodemailer, STARTTLS/implicit TLS); configure credentials in Admin → Email Flow or environment variables. Without a provider, events are logged in `email_logs` as `queued`.
- **Clean status wording**: user-facing approvals show *Approved / Declined / Cancelled* only; balance credits use the admin's review note verbatim, never attributing actions to an administrator. User transaction and earnings lists omit received timestamps.

## Payment methods, centered alerts & dashboard design

- **Deposit methods** (`/admin/deposits`): create crypto or bank deposit methods with manual or automatic processing, custom display name, address/bank details, instructions, min/max amounts, per-method fee and instant processing. Users see only the clean display name under **Deposit method** — never the internal processing type.
- **Withdrawal methods** (`/admin/withdrawals`): create crypto, bank withdrawal or bank transfer payout methods with manual or automatic processing, destination details, limits, fees and instant processing. Users see only the display name under **Withdrawal method**.
- **Instant processing**: an automatic method with instant processing enabled is finalized immediately on submission (crediting a deposit or completing a payout, with all notifications, bonus rules and approval emails). Other methods enter the admin review queue on the corresponding page.
- **Centered notifications**: the notification dropdown is centered horizontally inside the dashboard header on both user and admin layouts, with a viewport-safe width and caret, so it stays fully visible on desktop and mobile.
- **Dashboard design**: unified command-center headers, stat tiles with top accent glows, quick-action module grids and consistent panels across user and admin pages.
