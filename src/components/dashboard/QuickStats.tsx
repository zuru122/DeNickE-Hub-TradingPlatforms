
import { useNavigate } from "react-router-dom";
import type { Trade, TradeStatus } from "../../types";

interface QuickStatsProps {
  trades: Trade[];
  walletBalance: number;
  loading?: boolean;
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg: string;
  trend?: string;
  trendUp?: boolean;
  onClick?: () => void;
  loading?: boolean;
}

function StatCard({ label, value, icon, iconBg, trend, trendUp, onClick, loading }: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col gap-4 ${
        onClick ? "cursor-pointer hover:shadow-md hover:border-gray-200 dark:hover:border-gray-600 transition-all" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
        {trend && (
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              trendUp
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            }`}
          >
            {trend}
          </span>
        )}
      </div>
      {loading ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded w-20" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24" />
        </div>
      ) : (
        <div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
        </div>
      )}
    </div>
  );
}

function countByStatus(trades: Trade[], status: TradeStatus): number {
  return trades.filter((t) => t.status === status).length;
}

function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) {
    return `₦${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `₦${(amount / 1_000).toFixed(0)}K`;
  }
  return `₦${amount.toFixed(0)}`;
}

export function QuickStats({ trades, walletBalance, loading = false }: QuickStatsProps) {
  const navigate = useNavigate();

  const totalTrades = trades.length;
  const pendingTrades = countByStatus(trades, "pending");
  const approvedTrades = countByStatus(trades, "approved") + countByStatus(trades, "paid");
  const rejectedTrades = countByStatus(trades, "rejected");

  const totalEarned = trades
    .filter((t) => t.status === "approved" || t.status === "paid")
    .reduce((sum, t) => sum + (t.actual_payout ?? t.estimated_payout), 0);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        label="Wallet Balance"
        value={formatCurrency(walletBalance)}
        loading={loading}
        iconBg="bg-[#0F4C81]/10 dark:bg-[#0F4C81]/20"
        icon={
          <svg className="w-5 h-5 text-[#0F4C81] dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
        }
        onClick={() => navigate("/wallet")}
      />

      <StatCard
        label="Total Trades"
        value={totalTrades}
        loading={loading}
        iconBg="bg-purple-100 dark:bg-purple-900/20"
        icon={
          <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        }
        onClick={() => navigate("/trades")}
      />

      <StatCard
        label="Pending Trades"
        value={pendingTrades}
        loading={loading}
        iconBg="bg-yellow-100 dark:bg-yellow-900/20"
        trend={pendingTrades > 0 ? `${pendingTrades} awaiting` : undefined}
        trendUp={false}
        icon={
          <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
        onClick={() => navigate("/trades")}
      />

      <StatCard
        label="Total Earned"
        value={formatCurrency(totalEarned)}
        loading={loading}
        iconBg="bg-[#00A86B]/10 dark:bg-[#00A86B]/20"
        trend={approvedTrades > 0 ? `${approvedTrades} approved` : undefined}
        trendUp={true}
        icon={
          <svg className="w-5 h-5 text-[#00A86B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
    </div>
  );
}
  