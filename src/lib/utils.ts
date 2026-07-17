
import type { TradeStatus, WithdrawalStatus, TransactionType, ToastVariant, NotificationCategory } from "../types";

// ─── Class Name Helpers ───────────────────────────────────────────────────────

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

// ─── Currency Formatting ──────────────────────────────────────────────────────

export function formatCurrency(amount: number, currency = "NGN"): string {
  if (currency === "NGN") {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNGN(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

// ─── Date Formatting ──────────────────────────────────────────────────────────

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(dateString));
}

export function formatDateTime(dateString: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export function formatRelativeTime(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

// ─── Trade Status Helpers ─────────────────────────────────────────────────────

export function getTradeStatusColor(status: TradeStatus): string {
  const map: Record<TradeStatus, string> = {
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    processing: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    paid: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  };
  return map[status] ?? "bg-gray-100 text-gray-800";
}

export function getTradeStatusLabel(status: TradeStatus): string {
  const map: Record<TradeStatus, string> = {
    pending: "Pending",
    processing: "Processing",
    approved: "Approved",
    rejected: "Rejected",
    paid: "Paid",
  };
  return map[status] ?? status;
}

// ─── Withdrawal Status Helpers ────────────────────────────────────────────────

export function getWithdrawalStatusColor(status: WithdrawalStatus): string {
  const map: Record<WithdrawalStatus, string> = {
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    paid: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  };
  return map[status] ?? "bg-gray-100 text-gray-800";
}

export function getWithdrawalStatusLabel(status: WithdrawalStatus): string {
  const map: Record<WithdrawalStatus, string> = {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    paid: "Paid",
  };
  return map[status] ?? status;
}

// ─── Transaction Type Helpers ─────────────────────────────────────────────────

export function getTransactionTypeColor(type: TransactionType): string {
  return type === "credit"
    ? "text-green-600 dark:text-green-400"
    : "text-red-600 dark:text-red-400";
}

export function getTransactionSign(type: TransactionType): string {
  return type === "credit" ? "+" : "-";
}

// ─── Notification Helpers ─────────────────────────────────────────────────────

export function getNotificationIcon(category: NotificationCategory): string {
  const map: Record<NotificationCategory, string> = {
    trade_submitted: "📋",
    trade_approved: "✅",
    trade_rejected: "❌",
    wallet_credited: "💰",
    withdrawal_submitted: "🏦",
    withdrawal_approved: "✔️",
    withdrawal_paid: "💸",
    general: "🔔",
  };
  return map[category] ?? "🔔";
}

// ─── Toast Helpers ────────────────────────────────────────────────────────────

export function getToastStyles(variant: ToastVariant): string {
  const map: Record<ToastVariant, string> = {
    success: "bg-green-50 border-green-200 text-green-800 dark:bg-green-900/30 dark:border-green-700 dark:text-green-300",
    error: "bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-700 dark:text-red-300",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/30 dark:border-yellow-700 dark:text-yellow-300",
    info: "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300",
  };
  return map[variant];
}

// ─── String Helpers ───────────────────────────────────────────────────────────

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "…";
}

export function capitalize(str: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function generateId(): string {
  return crypto.randomUUID();
}

// ─── Payout Calculator ────────────────────────────────────────────────────────

export function calculatePayout(cardValueUSD: number, ratePerDollar: number): number {
  return cardValueUSD * ratePerDollar;
}

// ─── File Helpers ─────────────────────────────────────────────────────────────

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function isValidImageType(file: File): boolean {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  return allowedTypes.includes(file.type);
}

export function isValidFileSize(file: File, maxMB = 5): boolean {
  return file.size <= maxMB * 1024 * 1024;
}

// ─── Validation Helpers ───────────────────────────────────────────────────────

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^\+?[\d\s\-().]{7,20}$/.test(phone);
}

export function isStrongPassword(password: string): boolean {
  return password.length >= 8;
}

// ─── Supabase Storage URL Helper ──────────────────────────────────────────────

export function getPublicStorageUrl(bucket: string, path: string, supabaseUrl: string): string {
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${path}`;
}

// ─── Namespace export (contract requires Utils as named export) ───────────────

export const Utils = {
  cn,
  formatCurrency,
  formatUSD,
  formatNGN,
  formatNumber,
  formatDate,
  formatDateTime,
  formatRelativeTime,
  getTradeStatusColor,
  getTradeStatusLabel,
  getWithdrawalStatusColor,
  getWithdrawalStatusLabel,
  getTransactionTypeColor,
  getTransactionSign,
  getNotificationIcon,
  getToastStyles,
  truncate,
  capitalize,
  slugify,
  generateId,
  calculatePayout,
  formatFileSize,
  isValidImageType,
  isValidFileSize,
  isValidEmail,
  isValidPhone,
  isStrongPassword,
  getPublicStorageUrl,
};
  