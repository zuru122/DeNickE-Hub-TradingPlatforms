
import type { Wallet } from "../../types";

interface WalletBalanceProps {
  wallet: Wallet | null;
  loading?: boolean;
  onRequestWithdrawal?: () => void;
}

export function WalletBalance({ wallet, loading, onRequestWithdrawal }: WalletBalanceProps) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n);

  if (loading) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-[#0F4C81] to-[#1a6fba] p-6 text-white animate-pulse">
        <div className="h-4 w-32 rounded bg-white/20 mb-4" />
        <div className="h-10 w-48 rounded bg-white/20 mb-6" />
        <div className="flex gap-4">
          <div className="h-16 flex-1 rounded-xl bg-white/10" />
          <div className="h-16 flex-1 rounded-xl bg-white/10" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#0F4C81] to-[#1a6fba] p-6 text-white shadow-lg">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-sm font-medium text-blue-200">Available Balance</p>
          <p className="text-4xl font-bold mt-1 tracking-tight">
            {fmt(wallet?.balance ?? 0)}
          </p>
        </div>
        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-6">
        <div className="rounded-xl bg-white/10 p-3">
          <p className="text-xs text-blue-200 font-medium">Total Credited</p>
          <p className="text-lg font-bold mt-1">{fmt(wallet?.total_credited ?? 0)}</p>
        </div>
        <div className="rounded-xl bg-white/10 p-3">
          <p className="text-xs text-blue-200 font-medium">Total Withdrawn</p>
          <p className="text-lg font-bold mt-1">{fmt(wallet?.total_debited ?? 0)}</p>
        </div>
      </div>

      {onRequestWithdrawal && (
        <button
          onClick={onRequestWithdrawal}
          className="mt-4 w-full rounded-xl bg-[#00A86B] hover:bg-[#008f5a] transition-colors py-3 text-sm font-semibold text-white"
        >
          Request Withdrawal
        </button>
      )}
    </div>
  );
}
  