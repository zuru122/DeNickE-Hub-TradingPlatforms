
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/layout/DashboardLayout";
import { WalletCard } from "../components/dashboard/WalletCard";
import { QuickStats } from "../components/dashboard/QuickStats";
import { TradeHistoryTable } from "../components/dashboard/TradeHistoryTable";
import { RecentTransactions } from "../components/dashboard/RecentTransactions";
import { useAuth } from "../hooks/useAuth";
import { useWallet } from "../hooks/useWallet";
import { useTrades } from "../hooks/useTrades";
import { useNotifications } from "../hooks/useNotifications";
import { supabase } from "../lib/supabase";

export default function DashboardPage() {
  const { user } = useAuth();
  const { wallet, transactions, loading: walletLoading } = useWallet();
  const { trades, loading: tradesLoading } = useTrades();
  const { notifications, unreadCount } = useNotifications();
  const [profile, setProfile] = useState<{ full_name: string; email: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setProfile(data);
      });
  }, [user]);

  const pendingTrades = trades.filter((t) => t.status === "pending").length;
  const approvedTrades = trades.filter((t) => t.status === "approved").length;
  const completedTrades = trades.filter((t) => t.status === "paid").length;
  const recentTrades = trades.slice(0, 5);
  const recentTransactions = transactions.slice(0, 5);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome back, {profile?.full_name?.split(" ")[0] ?? "User"} 👋
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Here's what's happening with your account today.
            </p>
          </div>
          <Link
            to="/submit-trade"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F4C81] hover:bg-[#0d3f6e] text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Sell Gift Card
          </Link>
        </div>

        {/* Quick Stats */}
        <QuickStats
          loading={tradesLoading}
        />

        {/* Wallet Card */}
        <WalletCard
          loading={walletLoading}
        />

        {/* Two-column grid for trades and transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TradeHistoryTable trades={recentTrades} loading={tradesLoading} />
          <RecentTransactions transactions={recentTransactions} loading={walletLoading} />
        </div>
      </div>
    </DashboardLayout>
  );
}
  