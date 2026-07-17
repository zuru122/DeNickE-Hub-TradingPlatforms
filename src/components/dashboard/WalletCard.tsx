
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Wallet } from "../../types";

interface WalletCardProps {
  wallet: Wallet | null;
  loading?: boolean;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function WalletCard({ wallet, loading = false }: WalletCardProps) {
  const navigate = useNavigate();
  const [balanceVisible, setBalanceVisible] = useState(true);

  if (loading) {
    return (
      <div className="rounded-2xl bg-gradient-to-br from-[#0F4C81] to-[#1a6db5] p-6 text-white shadow-xl animate-pulse">
        <div className="flex items-center justify-between mb-6">
          <div className="h-4 w-32 bg-white/20 rounded" />
          <div className="h-8 w-8 bg-white/20 rounded-full" />
        </div>
        <div className="h-10 w-48 bg-white/20 rounded mb-2" />
        <div className="h-4 w-24 bg-white/20 rounded mb-6" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-16 bg-white/10 rounded-xl" />
          <div className="h-16 bg-white/10 rounded-xl" />
        </div>
      </div>
    );
  }

  const balance = wallet?.balance ?? 0;
  const totalCredited = wallet?.balance ?? 0;
  const totalDebited = wallet?.balance ?? 0;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#0F4C81] to-[#1a6db5] p-6 text-white shadow-xl relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24 pointer-events-none" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <span className="text-sm font-medium text-white/80">My Wallet</span>
          </div>
          <button
            onClick={() => setBalanceVisible((v) => !v)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            aria-label={balanceVisible ? "Hide balance" : "Show balance"}
          >
            {balanceVisible ? (
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            )}
          </button>
        </div>

        {/* Balance */}
        <div className="mb-6">
          <p className="text-xs text-white/60 uppercase tracking-widest mb-1">Available Balance</p>
          <p className="text-3xl font-bold tracking-tight">
            {balanceVisible ? formatCurrency(balance) : "₦ ••••••"}
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <svg className="w-3.5 h-3.5 text-[#00A86B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
              </svg>
              <span className="text-xs text-white/60">Total Earned</span>
            </div>
            <p className="text-sm font-semibold">
              {balanceVisible ? formatCurrency(totalCredited) : "₦ ••••"}
            </p>
          </div>
          <div className="bg-white/10 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <svg className="w-3.5 h-3.5 text-[#F5B041]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
              </svg>
              <span className="text-xs text-white/60">Total Withdrawn</span>
            </div>
            <p className="text-sm font-semibold">
              {balanceVisible ? formatCurrency(totalDebited) : "₦ ••••"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-5">
          <button
            onClick={() => navigate("/submit-trade")}
            className="flex-1 bg-[#00A86B] hover:bg-[#008f5a] text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
          >
            Sell Gift Card
          </button>
          <button
            onClick={() => navigate("/wallet")}
            className="flex-1 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
          >
            View Wallet
          </button>
        </div>
      </div>
    </div>
  );
}
  