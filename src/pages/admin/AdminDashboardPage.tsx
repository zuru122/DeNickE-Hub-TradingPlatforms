
import { useMemo } from "react";
import {
  Users,
  ArrowLeftRight,
  Clock,
  CheckCircle,
  XCircle,
  Wallet,
  TrendingUp,
  DollarSign,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { useAdminStats } from "../../hooks/useAdminStats";
import { Spinner } from "../../components/ui/Spinner";
import type { Trade, Withdrawal } from "../../types";

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  change?: string;
  changeType?: "up" | "down" | "neutral";
}

function StatCard({ label, value, icon, color, bgColor, change, changeType }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          {change && (
            <p
              className={`mt-1 text-xs font-medium ${
                changeType === "up"
                  ? "text-green-600"
                  : changeType === "down"
                  ? "text-red-500"
                  : "text-gray-400"
              }`}
            >
              {change}
            </p>
          )}
        </div>
        <div className={`rounded-xl p-3 ${bgColor}`}>
          <span className={color}>{icon}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Trade Status Badge ───────────────────────────────────────────────────────

function TradeBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    processing: "bg-blue-100 text-blue-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    paid: "bg-purple-100 text-purple-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        map[status] ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

// ─── Withdrawal Status Badge ──────────────────────────────────────────────────

function WithdrawalBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    paid: "bg-purple-100 text-purple-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        map[status] ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

// ─── Format helpers ───────────────────────────────────────────────────────────

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminDashboardPage() {
  const { stats, loading, error, refetch } = useAdminStats();

  const statCards = useMemo(
    () => [
      {
        label: "Total Users",
        value: stats.totalUsers.toLocaleString(),
        icon: <Users size={22} />,
        color: "text-[#0F4C81]",
        bgColor: "bg-blue-50",
      },
      {
        label: "Total Trades",
        value: stats.totalTrades.toLocaleString(),
        icon: <ArrowLeftRight size={22} />,
        color: "text-indigo-600",
        bgColor: "bg-indigo-50",
      },
      {
        label: "Pending Trades",
        value: stats.pendingTrades.toLocaleString(),
        icon: <Clock size={22} />,
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        change: stats.pendingTrades > 0 ? "Needs attention" : "All clear",
        changeType: (stats.pendingTrades > 0 ? "down" : "up") as "up" | "down",
      },
      {
        label: "Processing",
        value: stats.processingTrades.toLocaleString(),
        icon: <RefreshCw size={22} />,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
      },
      {
        label: "Approved Trades",
        value: stats.approvedTrades.toLocaleString(),
        icon: <CheckCircle size={22} />,
        color: "text-[#00A86B]",
        bgColor: "bg-green-50",
      },
      {
        label: "Rejected Trades",
        value: stats.rejectedTrades.toLocaleString(),
        icon: <XCircle size={22} />,
        color: "text-red-500",
        bgColor: "bg-red-50",
      },
      {
        label: "Paid Trades",
        value: stats.paidTrades.toLocaleString(),
        icon: <DollarSign size={22} />,
        color: "text-purple-600",
        bgColor: "bg-purple-50",
      },
      {
        label: "Total Withdrawals",
        value: stats.totalWithdrawals.toLocaleString(),
        icon: <Wallet size={22} />,
        color: "text-orange-600",
        bgColor: "bg-orange-50",
      },
      {
        label: "Pending Withdrawals",
        value: stats.pendingWithdrawals.toLocaleString(),
        icon: <AlertCircle size={22} />,
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        change: stats.pendingWithdrawals > 0 ? "Awaiting review" : "None pending",
        changeType: (stats.pendingWithdrawals > 0 ? "down" : "up") as "up" | "down",
      },
      {
        label: "Total Revenue",
        value: formatCurrency(stats.totalRevenue),
        icon: <TrendingUp size={22} />,
        color: "text-[#00A86B]",
        bgColor: "bg-green-50",
        change: "Lifetime earnings",
        changeType: "neutral" as const,
      },
    ],
    [stats]
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center">
          <Spinner size="lg" />
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="flex h-64 flex-col items-center justify-center gap-4">
          <div className="flex items-center gap-2 text-red-500">
            <AlertCircle size={20} />
            <p className="text-sm font-medium">{error}</p>
          </div>
          <button
            onClick={() => refetch()}
            className="rounded-lg bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0d3f6e]"
          >
            Retry
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Refresh */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Welcome back, Admin
          </h2>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            Here&apos;s what&apos;s happening on your platform today.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          <RefreshCw size={15} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Stat cards grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      {/* Pending payouts highlight */}
      {stats.pendingPayouts > 0 && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 dark:border-yellow-700/40 dark:bg-yellow-900/20">
          <AlertCircle size={18} className="shrink-0 text-yellow-600 dark:text-yellow-400" />
          <p className="text-sm text-yellow-800 dark:text-yellow-300">
            <span className="font-semibold">
              {formatCurrency(stats.pendingPayouts)}
            </span>{" "}
            in pending payouts awaiting your review.
          </p>
        </div>
      )}

      {/* Recent activity grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Recent Trades */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Trades</h3>
            <a
              href="/admin/trades"
              className="text-xs font-semibold text-[#0F4C81] hover:underline dark:text-blue-400"
            >
              View all
            </a>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-700">
            {stats.recentTrades.length === 0 ? (
              <div className="flex h-32 items-center justify-center">
                <p className="text-sm text-gray-400">No trades yet</p>
              </div>
            ) : (
              stats.recentTrades.slice(0, 5).map((trade: Trade) => (
                <div
                  key={trade.id}
                  className="flex items-center justify-between px-5 py-3 transition hover:bg-gray-50 dark:hover:bg-gray-700/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                      {trade.brand?.name ?? "Unknown Brand"}
                    </p>
                    <p className="text-xs text-gray-400">{formatDate(trade.created_at)}</p>
                  </div>
                  <div className="ml-4 flex shrink-0 flex-col items-end gap-1">
                    <TradeBadge status={trade.status} />
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      {formatCurrency(trade.card_value)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Withdrawals */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Withdrawals</h3>
            <a
              href="/admin/withdrawals"
              className="text-xs font-semibold text-[#0F4C81] hover:underline dark:text-blue-400"
            >
              View all
            </a>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-700">
            {stats.recentWithdrawals.length === 0 ? (
              <div className="flex h-32 items-center justify-center">
                <p className="text-sm text-gray-400">No withdrawals yet</p>
              </div>
            ) : (
              stats.recentWithdrawals.slice(0, 5).map((w: Withdrawal) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between px-5 py-3 transition hover:bg-gray-50 dark:hover:bg-gray-700/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                      {w.profile?.full_name ?? w.account_name}
                    </p>
                    <p className="text-xs text-gray-400">{formatDate(w.created_at)}</p>
                  </div>
                  <div className="ml-4 flex shrink-0 flex-col items-end gap-1">
                    <WithdrawalBadge status={w.status} />
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      {formatCurrency(w.amount)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Summary footer */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Approved Withdrawals
          </p>
          <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
            {stats.approvedWithdrawals.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Paid Withdrawals
          </p>
          <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
            {stats.paidWithdrawals.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Pending Payouts (value)
          </p>
          <p className="mt-2 text-xl font-bold text-[#00A86B]">
            {formatCurrency(stats.pendingPayouts)}
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
  