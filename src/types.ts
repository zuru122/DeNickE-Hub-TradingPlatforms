
// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  role: "customer" | "admin";
  email_confirmed_at?: string | null;
}

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
}

// ─── Profile ─────────────────────────────────────────────────────────────────

export type UserStatus = "active" | "suspended";

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: "customer" | "admin";
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

// ─── Gift Cards ───────────────────────────────────────────────────────────────

export type GiftCardCountry = string;
export type GiftCardType = "physical" | "digital" | "ecode";

export interface GiftCardBrand {
  id: string;
  name: string;
  logo_url: string | null;
  country: GiftCardCountry;
  card_type: GiftCardType;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GiftCardBrandFormData {
  name: string;
  country: string;
  card_type: GiftCardType;
  logo_url?: string;
  is_active: boolean;
}

export interface GiftCardRate {
  id: string;
  brand_id: string;
  min_value: number;
  max_value: number;
  rate_per_dollar: number;
  currency: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  gift_card_brands?: GiftCardBrand;
}

export interface GiftCardRateFormData {
  brand_id: string;
  min_value: number;
  max_value: number;
  rate_per_dollar: number;
  currency: string;
  is_active: boolean;
}

// ─── Trades ───────────────────────────────────────────────────────────────────

export type TradeStatus = "pending" | "processing" | "approved" | "rejected" | "paid";

export interface TradeImage {
  id: string;
  trade_id: string;
  image_url: string;
  image_type: "card" | "receipt";
  created_at: string;
}

export interface Trade {
  id: string;
  user_id: string;
  brand_id: string;
  rate_id: string | null;
  card_value: number;
  estimated_payout: number;
  actual_payout: number | null;
  status: TradeStatus;
  notes: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  gift_card_brands?: GiftCardBrand;
  gift_card_rates?: GiftCardRate;
  profiles?: Profile;
  trade_images?: TradeImage[];
}

export interface SubmitTradeInput {
  brand_id: string;
  rate_id: string;
  card_value: number;
  estimated_payout: number;
  notes?: string;
  card_images: File[];
  receipt_images?: File[];
}

// ─── Wallet ───────────────────────────────────────────────────────────────────

export type TransactionType = "credit" | "debit";

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  user_id: string;
  amount: number;
  type: TransactionType;
  description: string;
  reference: string | null;
  trade_id: string | null;
  withdrawal_id: string | null;
  created_at: string;
}

// ─── Withdrawals ──────────────────────────────────────────────────────────────

export type WithdrawalStatus = "pending" | "approved" | "rejected" | "paid";

export interface Withdrawal {
  id: string;
  user_id: string;
  wallet_id: string;
  amount: number;
  bank_name: string;
  account_name: string;
  account_number: string;
  status: WithdrawalStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface WithdrawalFormData {
  amount: number;
  bank_name: string;
  account_name: string;
  account_number: string;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export type NotificationCategory =
  | "trade_submitted"
  | "trade_approved"
  | "trade_rejected"
  | "wallet_credited"
  | "withdrawal_submitted"
  | "withdrawal_approved"
  | "withdrawal_paid"
  | "general";

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  is_read: boolean;
  created_at: string;
}

export interface NotificationFormData {
  user_id?: string;
  title: string;
  message: string;
  category: NotificationCategory;
  send_to_all?: boolean;
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export interface AppSettings {
  id: string;
  company_name: string;
  company_email: string;
  company_phone: string | null;
  company_address: string | null;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  maintenance_mode: boolean;
  created_at: string;
  updated_at: string;
}

export interface SettingsFormData {
  company_name: string;
  company_email: string;
  company_phone?: string;
  company_address?: string;
  logo_url?: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  maintenance_mode: boolean;
}

// ─── Toast ────────────────────────────────────────────────────────────────────

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
  duration?: number;
}

// ─── Contact Form ─────────────────────────────────────────────────────────────

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}
  