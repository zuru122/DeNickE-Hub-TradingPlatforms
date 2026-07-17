
# De Nick E-Hub – Trading Platform

> A secure, modern fintech web application for selling gift cards directly to the company.

---

## Overview

De Nick E-Hub is a production-ready gift card trading platform where customers can sell their gift cards directly to the company. This is **not** a peer-to-peer marketplace — every trade is manually reviewed and verified by an administrator before funds are credited to the customer's wallet.

The platform is designed with scalability, security, and a professional fintech user experience in mind, with a clear path for future expansion into cryptocurrency trading, bill payments, airtime/data sales, and other digital financial services.

---

## Features

### Customer-Facing
- **Authentication** — Register, login, email verification, forgot/reset password
- **Landing Page** — Hero section, live exchange rates ticker, How It Works, Why Choose Us, FAQs, Testimonials, Contact Form
- **Dashboard** — Wallet balance, quick stats, recent trade history, recent transactions, notifications
- **Gift Card Submission** — Select brand, country, card type & value; auto-calculated payout estimate; image & receipt upload
- **Trade History** — Full trade log with status tracking (Pending → Processing → Approved/Rejected → Paid)
- **Trade Detail** — View uploaded images, notes, status timeline per trade
- **Wallet** — Real-time balance, full transaction history (credits & debits)
- **Withdrawals** — Submit withdrawal requests with bank details; track status (Pending → Approved → Paid/Rejected)
- **Notifications** — In-app notification centre with read/unread state
- **Profile** — Update display name, avatar, account details

### Admin-Facing
- **Admin Dashboard** — Total users, total trades, pending trades, completed trades, withdrawal requests, revenue summary
- **Trade Management** — Review submitted trades, preview uploaded images, approve/reject with notes, change trade status
- **Gift Card Brands** — Add, edit, enable/disable gift card brands
- **Exchange Rates** — Create, edit, and delete tiered exchange rates per brand (e.g. $20–$99 @ ₦1,450/$)
- **User Management** — View all customers, search, suspend, and reactivate accounts
- **Withdrawal Management** — View requests, approve, reject, mark as paid
- **Notifications** — Send platform-wide or user-targeted notifications
- **Settings** — Update company information and platform configuration

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React 19 + TypeScript |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS 3 |
| Routing | React Router DOM 7 |
| Backend / Auth | Supabase (Auth, PostgreSQL, Storage, Edge Functions) |
| Icons | Lucide React |
| Forms | React Hook Form + Zod + @hookform/resolvers |
| Charts / Stats | Recharts |
| Utilities | clsx, tailwind-merge, date-fns |

---

## Database Schema

All tables use UUID primary keys and are protected by Row Level Security (RLS).

- **profiles** — Extended user data (full name, avatar, role, status)
- **gift_card_brands** — Supported gift card brands with enable/disable flag
- **gift_card_rates** — Tiered exchange rates per brand (min/max value, rate per dollar)
- **trades** — Customer trade submissions with status tracking
- **trade_images** — Uploaded images linked to a trade
- **wallets** — One wallet per customer (current balance)
- **wallet_transactions** — Full credit/debit ledger per wallet
- **withdrawals** — Customer withdrawal requests with bank details and status
- **notifications** — Per-user notification records with read state
- **settings** — Key-value platform configuration store

---

## Supabase Storage Buckets

| Bucket | Purpose |
|---|---|
| `gift-card-images` | Gift card photos uploaded during trade submission |
| `receipts` | Optional receipt images uploaded during trade submission |
| `profile-images` | Customer avatar / profile pictures |

---

## User Roles

| Role | Access |
|---|---|
| `customer` | Own profile, own trades, own wallet, own withdrawals, own notifications |
| `admin` | Full platform access — all users, all trades, all withdrawals, settings, rates |

Role is stored in the `profiles` table and enforced via Supabase RLS policies and frontend `ProtectedRoute` guards.

---

## Trade Status Flow

```
Pending → Processing → Approved → Paid
                    ↘ Rejected
```

Wallet is credited automatically when an admin approves a trade.

## Withdrawal Status Flow

```
Pending → Approved → Paid
        ↘ Rejected
```

---

## Design System

| Token | Value |
|---|---|
| Primary | `#0F4C81` (deep blue) |
| Secondary | `#00A86B` (green) |
| Accent | `#F5B041` (amber) |
| Style | Modern fintech — rounded cards, clean typography, smooth animations |
| Responsive | Mobile-first, fully responsive across all breakpoints |
| Theme | Light mode + Dark mode support |

---

## Project Structure

```
src/
├── components/
│   ├── admin/          # Admin-specific components (sidebar, layout, modals, badges)
│   ├── dashboard/      # Customer dashboard widgets (wallet card, stats, tables)
│   ├── landing/        # Landing page sections (hero, rates, how-it-works, FAQs…)
│   ├── layout/         # Shared layouts (Navbar, Footer, DashboardLayout)
│   ├── trades/         # Trade submission components (selector, calculator, uploader)
│   ├── ui/             # Base UI primitives (Button, Input, Modal, Badge, Toast…)
│   ├── wallet/         # Wallet components (balance, transactions, withdrawal form)
│   └── ProtectedRoute.tsx
├── contexts/
│   └── AuthContext.tsx  # Global auth state provider
├── hooks/
│   ├── useAuth.ts
│   ├── useProfile.ts
│   ├── useTrades.ts
│   ├── useWallet.ts
│   ├── useWithdrawals.ts
│   ├── useNotifications.ts
│   ├── useGiftCards.ts
│   ├── useExchangeRates.ts
│   ├── useAdminStats.ts
│   └── useSettings.ts
├── lib/
│   ├── supabase.ts      # Shared Supabase client
│   ├── utils.ts         # Shared utility helpers
│   └── constants.ts     # App-wide constants
├── pages/
│   ├── admin/           # Admin pages (dashboard, trades, gift cards, rates, users…)
│   ├── HomePage.tsx
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ForgotPasswordPage.tsx
│   ├── ResetPasswordPage.tsx
│   ├── AuthCallbackPage.tsx
│   ├── DashboardPage.tsx
│   ├── ProfilePage.tsx
│   ├── NotificationsPage.tsx
│   ├── SubmitTradePage.tsx
│   ├── TradeDetailPage.tsx
│   ├── TradeHistoryPage.tsx
│   ├── WalletPage.tsx
│   └── WithdrawalsPage.tsx
├── types.ts             # Shared TypeScript types & interfaces
├── App.tsx              # Root route definitions
└── index.css            # Tailwind directives + global styles
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project

### Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Install & Run

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Security

- **Supabase Auth** — Email/password authentication with email confirmation
- **Row Level Security** — All tables enforce RLS; customers can only access their own records
- **Protected Routes** — Frontend route guards redirect unauthenticated or unauthorised users
- **Role-Based Access Control** — Admin routes are inaccessible to customers at both the UI and database level
- **Secure File Uploads** — Storage bucket policies restrict uploads to authenticated users; only URLs are stored in the database
- **Input Validation** — All forms validated with Zod schemas before submission

---

## Future Expansion

The platform is architected for modular growth. Planned future services:

- **Cryptocurrency Trading** — Buy/sell crypto with wallet integration
- **Bill Payments** — Electricity, water, cable TV, internet
- **Airtime & Data** — Top-up any Nigerian network
- **International Transfers** — Cross-border money movement

---

## License

Private & Proprietary — De Nick E-Hub © 2025. All rights reserved.
  