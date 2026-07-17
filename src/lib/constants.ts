
import type { GiftCardCountry, GiftCardType, NotificationCategory } from "../types";

// ─── Brand ────────────────────────────────────────────────────────────────────

export const APP_NAME = "De Nick E-Hub";
export const APP_TAGLINE = "Sell Your Gift Cards. Get Paid Fast.";
export const APP_DESCRIPTION =
  "De Nick E-Hub is a secure digital platform where you can sell your gift cards directly to us at the best rates. Fast, reliable, and trusted.";

// ─── Colors (matches Tailwind config + CSS vars) ──────────────────────────────

export const COLORS = {
  primary: "#0F4C81",
  primaryLight: "#1a6bbf",
  primaryDark: "#0a3560",
  secondary: "#00A86B",
  secondaryLight: "#00c97f",
  secondaryDark: "#007a4e",
  accent: "#F5B041",
  accentLight: "#f7c26b",
  accentDark: "#d4922e",
  danger: "#EF4444",
  warning: "#F59E0B",
  success: "#10B981",
  info: "#3B82F6",
} as const;

// ─── Routes ───────────────────────────────────────────────────────────────────

export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  authCallback: "/auth/callback",
  dashboard: "/dashboard",
  profile: "/profile",
  notifications: "/notifications",
  submitTrade: "/submit-trade",
  tradeHistory: "/trades",
  tradeDetail: "/trades/:id",
  wallet: "/wallet",
  withdrawals: "/withdrawals",
  // Admin
  adminDashboard: "/admin",
  adminTrades: "/admin/trades",
  adminGiftCards: "/admin/gift-cards",
  adminExchangeRates: "/admin/exchange-rates",
  adminUsers: "/admin/users",
  adminWithdrawals: "/admin/withdrawals",
  adminNotifications: "/admin/notifications",
  adminSettings: "/admin/settings",
} as const;

// ─── Navigation ───────────────────────────────────────────────────────────────

export const CUSTOMER_NAV_ITEMS = [
  { label: "Dashboard", path: ROUTES.dashboard, icon: "LayoutDashboard" },
  { label: "Submit Trade", path: ROUTES.submitTrade, icon: "PlusCircle" },
  { label: "Trade History", path: ROUTES.tradeHistory, icon: "History" },
  { label: "Wallet", path: ROUTES.wallet, icon: "Wallet" },
  { label: "Withdrawals", path: ROUTES.withdrawals, icon: "ArrowDownToLine" },
  { label: "Notifications", path: ROUTES.notifications, icon: "Bell" },
  { label: "Profile", path: ROUTES.profile, icon: "User" },
] as const;

export const ADMIN_NAV_ITEMS = [
  { label: "Dashboard", path: ROUTES.adminDashboard, icon: "LayoutDashboard" },
  { label: "Trades", path: ROUTES.adminTrades, icon: "ClipboardList" },
  { label: "Gift Cards", path: ROUTES.adminGiftCards, icon: "CreditCard" },
  { label: "Exchange Rates", path: ROUTES.adminExchangeRates, icon: "TrendingUp" },
  { label: "Users", path: ROUTES.adminUsers, icon: "Users" },
  { label: "Withdrawals", path: ROUTES.adminWithdrawals, icon: "Banknote" },
  { label: "Notifications", path: ROUTES.adminNotifications, icon: "Bell" },
  { label: "Settings", path: ROUTES.adminSettings, icon: "Settings" },
] as const;

// ─── Gift Card Options ────────────────────────────────────────────────────────

export const GIFT_CARD_COUNTRIES: GiftCardCountry[] = [
  "USA",
  "UK",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Italy",
  "Spain",
  "Other",
];

export const GIFT_CARD_TYPES: GiftCardType[] = ["Physical", "E-code"];

// ─── Trade Status Options ─────────────────────────────────────────────────────

export const TRADE_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "paid", label: "Paid" },
] as const;

// ─── Withdrawal Status Options ────────────────────────────────────────────────

export const WITHDRAWAL_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "paid", label: "Paid" },
] as const;

// ─── Notification Categories ──────────────────────────────────────────────────

export const NOTIFICATION_CATEGORIES: { value: NotificationCategory; label: string }[] = [
  { value: "trade_submitted", label: "Trade Submitted" },
  { value: "trade_approved", label: "Trade Approved" },
  { value: "trade_rejected", label: "Trade Rejected" },
  { value: "wallet_credited", label: "Wallet Credited" },
  { value: "withdrawal_submitted", label: "Withdrawal Submitted" },
  { value: "withdrawal_approved", label: "Withdrawal Approved" },
  { value: "withdrawal_paid", label: "Withdrawal Paid" },
  { value: "general", label: "General" },
];

// ─── Storage Buckets ──────────────────────────────────────────────────────────

export const STORAGE_BUCKETS = {
  giftCardImages: "gift-card-images",
  receipts: "receipts",
  profileImages: "profile-images",
} as const;

// ─── File Upload ──────────────────────────────────────────────────────────────

export const FILE_UPLOAD = {
  maxSizeMB: 5,
  maxSizeBytes: 5 * 1024 * 1024,
  acceptedImageTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
  acceptedImageExtensions: ".jpg,.jpeg,.png,.webp",
  maxTradeImages: 5,
} as const;

// ─── Pagination ───────────────────────────────────────────────────────────────

export const PAGINATION = {
  defaultPageSize: 10,
  pageSizeOptions: [10, 20, 50],
} as const;

// ─── Default Settings ─────────────────────────────────────────────────────────

export const DEFAULT_SETTINGS = {
  company_name: APP_NAME,
  company_email: "support@denickehub.com",
  company_phone: null,
  company_address: null,
  min_withdrawal: 5000,
  max_withdrawal: 500000,
  withdrawal_fee: 0,
  maintenance_mode: false,
} as const;

// ─── Landing Page Content ─────────────────────────────────────────────────────

export const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: "Create an Account",
    description: "Sign up for free in under 2 minutes. Verify your email to get started.",
    icon: "UserPlus",
  },
  {
    step: 2,
    title: "Submit Your Gift Card",
    description: "Select your gift card brand, enter the card details, and upload clear images.",
    icon: "CreditCard",
  },
  {
    step: 3,
    title: "We Verify & Approve",
    description: "Our team manually verifies your card within minutes and approves your trade.",
    icon: "ShieldCheck",
  },
  {
    step: 4,
    title: "Get Paid Instantly",
    description: "Once approved, your wallet is credited. Withdraw to your bank anytime.",
    icon: "Banknote",
  },
] as const;

export const WHY_CHOOSE_US_FEATURES = [
  {
    title: "Best Rates",
    description: "We offer the most competitive exchange rates in the market, updated in real-time.",
    icon: "TrendingUp",
  },
  {
    title: "Fast Processing",
    description: "Most trades are verified and approved within 15–30 minutes.",
    icon: "Zap",
  },
  {
    title: "Secure Platform",
    description: "Bank-grade security protects your data and transactions at all times.",
    icon: "ShieldCheck",
  },
  {
    title: "24/7 Support",
    description: "Our dedicated support team is always available to assist you.",
    icon: "HeadphonesIcon",
  },
  {
    title: "Instant Wallet Credit",
    description: "Approved trades are credited to your wallet immediately.",
    icon: "Wallet",
  },
  {
    title: "Easy Withdrawals",
    description: "Withdraw your earnings directly to your bank account with ease.",
    icon: "Banknote",
  },
] as const;

export const FAQS = [
  {
    question: "How long does it take to process my gift card?",
    answer:
      "Most gift cards are verified and processed within 15 to 30 minutes during business hours. Complex cases may take up to 2 hours.",
  },
  {
    question: "What gift card brands do you accept?",
    answer:
      "We accept a wide range of popular gift card brands including Amazon, iTunes, Google Play, Steam, and many more. Check our rates page for the full list.",
  },
  {
    question: "How do I receive my payment?",
    answer:
      "Once your trade is approved, your wallet is credited immediately. You can then request a withdrawal to your bank account at any time.",
  },
  {
    question: "Is there a minimum or maximum amount I can trade?",
    answer:
      "Minimum and maximum values depend on the specific gift card brand and rate tier. These are clearly displayed when you select a card to trade.",
  },
  {
    question: "What happens if my trade is rejected?",
    answer:
      "If your trade is rejected, you will receive a notification with the reason. Common reasons include blurry images, already-used cards, or mismatched values.",
  },
  {
    question: "How secure is my personal information?",
    answer:
      "We use industry-standard encryption and security practices. Your personal data is never shared with third parties without your consent.",
  },
] as const;

export const TESTIMONIALS = [
  {
    name: "Adaeze Okonkwo",
    location: "Lagos, Nigeria",
    rating: 5,
    comment:
      "De Nick E-Hub is the best platform for selling gift cards. Fast, reliable, and the rates are unbeatable!",
    avatar: null,
  },
  {
    name: "Emeka Nwosu",
    location: "Abuja, Nigeria",
    rating: 5,
    comment:
      "I have been using this platform for 6 months and I have never had any issues. Payments are always on time.",
    avatar: null,
  },
  {
    name: "Fatima Aliyu",
    location: "Kano, Nigeria",
    rating: 5,
    comment:
      "Very professional team. My trade was approved in less than 20 minutes. Highly recommended!",
    avatar: null,
  },
  {
    name: "Chukwudi Eze",
    location: "Port Harcourt, Nigeria",
    rating: 5,
    comment:
      "Finally a trustworthy platform to sell gift cards. The process is simple and straightforward.",
    avatar: null,
  },
] as const;

// ─── Namespace export (contract requires Constants as named export) ────────────

export const Constants = {
  APP_NAME,
  APP_TAGLINE,
  APP_DESCRIPTION,
  COLORS,
  ROUTES,
  CUSTOMER_NAV_ITEMS,
  ADMIN_NAV_ITEMS,
  GIFT_CARD_COUNTRIES,
  GIFT_CARD_TYPES,
  TRADE_STATUSES,
  WITHDRAWAL_STATUSES,
  NOTIFICATION_CATEGORIES,
  STORAGE_BUCKETS,
  FILE_UPLOAD,
  PAGINATION,
  DEFAULT_SETTINGS,
  HOW_IT_WORKS_STEPS,
  WHY_CHOOSE_US_FEATURES,
  FAQS,
  TESTIMONIALS,
};
  