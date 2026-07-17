
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";

interface AdminStats {
  totalUsers: number;
  totalTrades: number;
  pendingTrades: number;
  processingTrades: number;
  approvedTrades: number;
  rejectedTrades: number;
  paidTrades: number;
  totalWithdrawals: number;
  pendingWithdrawals: number;
  approvedWithdrawals: number;
  paidWithdrawals: number;
  totalRevenue: number;
  pendingPayouts: number;
  recentTrades: RecentTrade[];
  recentWithdrawals: RecentWithdrawal[];
}

interface RecentTrade {
  id: string;
  created_at: string;
  status: string;
  estimated_payout: number;
  card_value: number;
  profiles: {
    full_name: string | null;
    email: string;
  } | null;
  gift_card_brands: {
    name: string;
  } | null;
}

interface RecentWithdrawal {
  id: string;
  created_at: string;
  status: string;
  amount: number;
  bank_name: string;
  account_name: string;
  profiles: {
    full_name: string | null;
    email: string;
  } | null;
}

interface UseAdminStatsReturn {
  stats: AdminStats | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const DEFAULT_STATS: AdminStats = {
  totalUsers: 0,
  totalTrades: 0,
  pendingTrades: 0,
  processingTrades: 0,
  approvedTrades: 0,
  rejectedTrades: 0,
  paidTrades: 0,
  totalWithdrawals: 0,
  pendingWithdrawals: 0,
  approvedWithdrawals: 0,
  paidWithdrawals: 0,
  totalRevenue: 0,
  pendingPayouts: 0,
  recentTrades: [],
  recentWithdrawals: [],
};

export function useAdminStats(): UseAdminStatsReturn {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch all counts in parallel
      const [
        usersResult,
        tradesResult,
        withdrawalsResult,
        recentTradesResult,
        recentWithdrawalsResult,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "customer"),

        supabase
          .from("trades")
          .select("id, status, estimated_payout, card_value, created_at", { count: "exact" }),

        supabase
          .from("withdrawals")
          .select("id, status, amount, created_at", { count: "exact" }),

        supabase
          .from("trades")
          .select(`
            id,
            created_at,
            status,
            estimated_payout,
            card_value,
            profiles (full_name, email),
            gift_card_brands (name)
          `)
          .order("created_at", { ascending: false })
          .limit(10),

        supabase
          .from("withdrawals")
          .select(`
            id,
            created_at,
            status,
            amount,
            bank_name,
            account_name,
            profiles (full_name, email)
          `)
          .order("created_at", { ascending: false })
          .limit(10),
      ]);

      // Surface errors
      if (usersResult.error) throw new Error(usersResult.error.message);
      if (tradesResult.error) throw new Error(tradesResult.error.message);
      if (withdrawalsResult.error) throw new Error(withdrawalsResult.error.message);
      if (recentTradesResult.error) throw new Error(recentTradesResult.error.message);
      if (recentWithdrawalsResult.error) throw new Error(recentWithdrawalsResult.error.message);

      const allTrades = tradesResult.data ?? [];
      const allWithdrawals = withdrawalsResult.data ?? [];

      // Compute trade status counts
      const pendingTrades = allTrades.filter((t) => t.status === "pending").length;
      const processingTrades = allTrades.filter((t) => t.status === "processing").length;
      const approvedTrades = allTrades.filter((t) => t.status === "approved").length;
      const rejectedTrades = allTrades.filter((t) => t.status === "rejected").length;
      const paidTrades = allTrades.filter((t) => t.status === "paid").length;

      // Compute withdrawal status counts
      const pendingWithdrawals = allWithdrawals.filter((w) => w.status === "pending").length;
      const approvedWithdrawals = allWithdrawals.filter((w) => w.status === "approved").length;
      const paidWithdrawals = allWithdrawals.filter((w) => w.status === "paid").length;

      // Revenue = sum of estimated_payout for paid trades
      const totalRevenue = allTrades
        .filter((t) => t.status === "paid")
        .reduce((sum, t) => sum + (t.estimated_payout ?? 0), 0);

      // Pending payouts = sum of estimated_payout for approved trades (not yet paid)
      const pendingPayouts = allTrades
        .filter((t) => t.status === "approved")
        .reduce((sum, t) => sum + (t.estimated_payout ?? 0), 0);

      setStats({
        totalUsers: usersResult.count ?? 0,
        totalTrades: tradesResult.count ?? 0,
        pendingTrades,
        processingTrades,
        approvedTrades,
        rejectedTrades,
        paidTrades,
        totalWithdrawals: withdrawalsResult.count ?? 0,
        pendingWithdrawals,
        approvedWithdrawals,
        paidWithdrawals,
        totalRevenue,
        pendingPayouts,
        recentTrades: (recentTradesResult.data as RecentTrade[]) ?? [],
        recentWithdrawals: (recentWithdrawalsResult.data as RecentWithdrawal[]) ?? [],
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load admin stats";
      setError(message);
      console.error("[useAdminStats] error:", message);
      setStats(DEFAULT_STATS);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats,
  };
}
  