
import { useState } from "react";
import DashboardLayout from "../components/layout/DashboardLayout";
import { useNotifications } from "../hooks/useNotifications";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import type { NotificationCategory } from "../types";

type FilterTab = "all" | "unread" | NotificationCategory;

const CATEGORY_META: Record<NotificationCategory | "general", { label: string; icon: string; color: string }> = {
  trade_submitted: { label: "Trade Submitted", icon: "📤", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  trade_approved: { label: "Trade Approved", icon: "✅", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  trade_rejected: { label: "Trade Rejected", icon: "❌", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  wallet_credited: { label: "Wallet Credited", icon: "💰", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  withdrawal_submitted: { label: "Withdrawal Submitted", icon: "🏦", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  withdrawal_approved: { label: "Withdrawal Approved", icon: "✔️", color: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400" },
  withdrawal_paid: { label: "Withdrawal Paid", icon: "💸", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  general: { label: "General", icon: "🔔", color: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300" },
};

function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function NotificationsPage() {
  const {
    notifications,
    loading,
    error,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [markingAll, setMarkingAll] = useState(false);

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "unread") return !n.is_read;
    return n.category === activeFilter;
  });

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    await markAllAsRead();
    setMarkingAll(false);
  };

  const handleMarkRead = async (id: string, isRead: boolean) => {
    if (!isRead) {
      await markAsRead(id);
    }
  };

  const filterTabs: { value: FilterTab; label: string; count?: number }[] = [
    { value: "all", label: "All", count: notifications.length },
    { value: "unread", label: "Unread", count: unreadCount },
    { value: "trade_approved", label: "Approved" },
    { value: "trade_rejected", label: "Rejected" },
    { value: "wallet_credited", label: "Credits" },
    { value: "withdrawal_paid", label: "Withdrawals" },
  ];

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {unreadCount > 0
                ? `You have ${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}.`
                : "You're all caught up!"}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllRead}
              disabled={markingAll}
            >
              {markingAll ? (
                <span className="flex items-center gap-2">
                  <Spinner size="xs" /> Marking…
                </span>
              ) : (
                "Mark all as read"
              )}
            </Button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveFilter(tab.value)}
              className={`flex flex-shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                activeFilter === tab.value
                  ? "bg-[#0F4C81] text-white shadow-sm"
                  : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-gray-700"
              }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs font-bold ${
                    activeFilter === tab.value
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Notification List */}
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <Spinner size="md" />
            </div>
          ) : error ? (
            <div className="flex h-48 flex-col items-center justify-center gap-2 text-center">
              <span className="text-3xl">⚠️</span>
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center gap-3 text-center">
              <span className="text-4xl">🔔</span>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {activeFilter === "unread"
                  ? "No unread notifications"
                  : "No notifications here yet"}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredNotifications.map((notification, idx) => {
                const meta = CATEGORY_META[notification.category] ?? CATEGORY_META.general;
                return (
                  <li
                    key={notification.id}
                    className={`group relative flex items-start gap-4 p-4 transition ${
                      !notification.is_read
                        ? "bg-blue-50/50 dark:bg-blue-900/10"
                        : "hover:bg-gray-50 dark:hover:bg-gray-700/30"
                    } ${idx === 0 ? "rounded-t-2xl" : ""} ${
                      idx === filteredNotifications.length - 1 ? "rounded-b-2xl" : ""
                    }`}
                  >
                    {/* Icon */}
                    <div
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-lg ${meta.color}`}
                    >
                      {meta.icon}
                    </div>

                    {/* Content */}
                    <div
                      className="min-w-0 flex-1 cursor-pointer"
                      onClick={() => handleMarkRead(notification.id, notification.is_read)}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-1">
                        <p
                          className={`text-sm ${
                            !notification.is_read
                              ? "font-semibold text-gray-900 dark:text-white"
                              : "font-medium text-gray-700 dark:text-gray-300"
                          }`}
                        >
                          {notification.title}
                        </p>
                        <span className="flex-shrink-0 text-xs text-gray-400 dark:text-gray-500">
                          {formatRelativeTime(notification.created_at)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                        {notification.message}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${meta.color}`}
                        >
                          {meta.label}
                        </span>
                        {!notification.is_read && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                            Unread
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-shrink-0 flex-col items-end gap-2">
                      {!notification.is_read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          title="Mark as read"
                          className="rounded p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notification.id)}
                        title="Delete notification"
                        className="rounded p-1 text-gray-300 opacity-0 transition group-hover:opacity-100 hover:text-red-500 dark:text-gray-600 dark:hover:text-red-400"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Summary footer */}
        {!loading && notifications.length > 0 && (
          <p className="text-center text-xs text-gray-400 dark:text-gray-600">
            Showing {filteredNotifications.length} of {notifications.length} notification
            {notifications.length !== 1 ? "s" : ""}
          </p>
        )}
      </div>
    </DashboardLayout>
  );
}
  