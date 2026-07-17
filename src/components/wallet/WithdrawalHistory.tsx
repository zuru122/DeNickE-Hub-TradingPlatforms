
import type { Withdrawal } from "../../types";

interface WithdrawalHistoryProps {
  withdrawals: Withdrawal[];
  loading?: boolean;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  approved: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  paid: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  paid: "Paid",
};

export function WithdrawalHistory({ withdrawals, loading }: WithdrawalHistoryProps) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n);

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString("en-NG", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800 animate-pulse">
            <div className="flex justify-between mb-2">
              <div className="h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
              <div className="h-5 w-16 rounded-full bg-gray-200 dark:bg-gray-700" />
            </div>
            <div className="h-3 w-48 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
        ))}
      </div>
    );
  }

  if (withdrawals.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <p className="text-gray-500 dark:text-gray-400 font-medium">No withdrawals yet</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
          Your withdrawal history will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {withdrawals.map((w) => (
        <div
          key={w.id}
          className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  {fmt(w.amount)}
                </p>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[w.status] ?? ""}`}
                >
                  {STATUS_LABELS[w.status] ?? w.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {w.bank_name} · {w.account_number}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                {w.account_name}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-gray-400 dark:text-gray-500">{fmtDate(w.created_at)}</p>
              {w.paid_at && (
                <p className="text-xs text-green-500 dark:text-green-400 mt-0.5">
                  Paid {fmtDate(w.paid_at)}
                </p>
              )}
            </div>
          </div>
          {w.admin_notes && (
            <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                <span className="font-medium">Note:</span> {w.admin_notes}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
  