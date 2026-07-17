
import { useNavigate } from "react-router-dom";
import type { Trade, TradeStatus } from "../../types";

interface TradeHistoryTableProps {
  trades: Trade[];
  loading?: boolean;
  limit?: number;
  showViewAll?: boolean;
}

const STATUS_CONFIG: Record<TradeStatus, { label: string; classes: string }> = {
  pending: {
    label: "Pending",
    classes: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  processing: {
    label: "Processing",
    classes: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  },
  approved: {
    label: "Approved",
    classes: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
  rejected: {
    label: "Rejected",
    classes: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
  paid: {
    label: "Paid",
    classes: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-4 py-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24" />
      </td>
      <td className="px-4 py-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20" />
      </td>
      <td className="px-4 py-3 hidden sm:table-cell">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16" />
      </td>
      <td className="px-4 py-3 hidden md:table-cell">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20" />
      </td>
      <td className="px-4 py-3">
        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
      </td>
      <td className="px-4 py-3 hidden lg:table-cell">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20" />
      </td>
    </tr>
  );
}

export function TradeHistoryTable({
  trades,
  loading = false,
  limit,
  showViewAll = false,
}: TradeHistoryTableProps) {
  const navigate = useNavigate();
  const displayTrades = limit ? trades.slice(0, limit) : trades;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#0F4C81]/10 dark:bg-[#0F4C81]/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-[#0F4C81] dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Recent Trades</h3>
        </div>
        {showViewAll && (
          <button
            onClick={() => navigate("/trades")}
            className="text-xs font-medium text-[#0F4C81] dark:text-blue-400 hover:underline"
          >
            View All
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-700/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Brand
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Value
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden sm:table-cell">
                Type
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">
                Payout
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden lg:table-cell">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
            ) : displayTrades.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                      <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">No trades yet</p>
                    <button
                      onClick={() => navigate("/submit-trade")}
                      className="text-xs font-medium text-[#0F4C81] dark:text-blue-400 hover:underline"
                    >
                      Submit your first trade
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              displayTrades.map((trade) => {
                const statusCfg = STATUS_CONFIG[trade.status];
                const payout = trade.actual_payout ?? trade.estimated_payout;
                return (
                  <tr
                    key={trade.id}
                    onClick={() => navigate(`/trades/${trade.id}`)}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {trade.gift_card_brands?.logo_url ? (
                          <img
                            src={trade.gift_card_brands.logo_url}
                            alt={trade.gift_card_brands?.name ?? "Brand"}
                            className="w-6 h-6 rounded object-contain"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded bg-[#0F4C81]/10 dark:bg-[#0F4C81]/20 flex items-center justify-center">
                            <span className="text-[10px] font-bold text-[#0F4C81] dark:text-blue-400">
                              {(trade.gift_card_brands?.name ?? "?")[0]}
                            </span>
                          </div>
                        )}
                        <span className="font-medium text-gray-900 dark:text-white text-xs truncate max-w-[80px]">
                          {trade.gift_card_brands?.name ?? "—"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 font-medium">
                      ${trade.card_value}
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden sm:table-cell">
                      {trade.gift_card_rates?.[0]?.card_type ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 font-medium hidden md:table-cell">
                      {formatCurrency(payout)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusCfg.classes}`}>
                        {statusCfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs hidden lg:table-cell">
                      {formatDate(trade.created_at)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
  