
import { useNavigate } from "react-router-dom";
import type { WalletTransaction, TransactionType } from "../../types";

interface RecentTransactionsProps {
  transactions: WalletTransaction[];
  loading?: boolean;
  limit?: number;
  showViewAll?: boolean;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
  }
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

const SOURCE_LABELS: Record<string, string> = {
  trade_approval: "Trade Approved",
  withdrawal: "Withdrawal",
  adjustment: "Adjustment",
  reversal: "Reversal",
};

function TransactionIcon({ type }: { type: TransactionType }) {
  if (type === "credit") {
    return (
      <div className="w-9 h-9 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
        </svg>
      </div>
    );
  }
  return (
    <div className="w-9 h-9 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
      <svg className="w-4 h-4 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
      </svg>
    </div>
  );
}

function SkeletonItem() {
  return (
    <div className="flex items-center gap-3 py-3 animate-pulse">
      <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-1.5" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20" />
      </div>
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20" />
    </div>
  );
}

export function RecentTransactions({
  transactions,
  loading = false,
  limit,
  showViewAll = false,
}: RecentTransactionsProps) {
  const navigate = useNavigate();
  const displayTxns = limit ? transactions.slice(0, limit) : transactions;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#00A86B]/10 dark:bg-[#00A86B]/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-[#00A86B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Recent Transactions</h3>
        </div>
        {showViewAll && (
          <button
            onClick={() => navigate("/wallet")}
            className="text-xs font-medium text-[#0F4C81] dark:text-blue-400 hover:underline"
          >
            View All
          </button>
        )}
      </div>

      {/* List */}
      <div className="divide-y divide-gray-50 dark:divide-gray-700/50 px-5">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonItem key={i} />)
        ) : displayTxns.length === 0 ? (
          <div className="py-12 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">No transactions yet</p>
            </div>
          </div>
        ) : (
          displayTxns.map((txn) => (
            <div key={txn.id} className="flex items-center gap-3 py-3">
              <TransactionIcon type={txn.type} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {txn.description || SOURCE_LABELS[txn.type] || txn.type}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {formatDate(txn.created_at)}
                  {" · "}
                  <span className="capitalize">{SOURCE_LABELS[txn.type] ?? txn.type}</span>
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p
                  className={`text-sm font-semibold ${
                    txn.type === "credit"
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {txn.type === "credit" ? "+" : "-"}
                  {formatCurrency(txn.amount)}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                  Bal: {formatCurrency(txn.amount)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
  