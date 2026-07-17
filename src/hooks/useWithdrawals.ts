
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "./useAuth";
import type { Withdrawal, WithdrawalFormData } from "../types";

interface UseWithdrawalsReturn {
  withdrawals: Withdrawal[];
  loading: boolean;
  submitting: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  submitWithdrawal: (data: WithdrawalFormData) => Promise<{ error: string | null }>;
  cancelWithdrawal: (id: string) => Promise<{ error: string | null }>;
}

export function useWithdrawals(): UseWithdrawalsReturn {
  const { user } = useAuth();
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWithdrawals = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("withdrawals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("[useWithdrawals] fetch error:", fetchError.message);
      setError(fetchError.message);
    } else {
      setWithdrawals((data as Withdrawal[]) ?? []);
    }

    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  const submitWithdrawal = useCallback(
    async (data: WithdrawalFormData): Promise<{ error: string | null }> => {
      if (!user?.id) return { error: "Not authenticated" };

      setSubmitting(true);

      // Fetch wallet first
      const { data: walletData, error: walletError } = await supabase
        .from("wallets")
        .select("id, balance")
        .eq("user_id", user.id)
        .maybeSingle();

      if (walletError || !walletData) {
        setSubmitting(false);
        return { error: walletError?.message ?? "Wallet not found" };
      }

      if (walletData.balance < data.amount) {
        setSubmitting(false);
        return { error: "Insufficient wallet balance" };
      }

      const { error: insertError } = await supabase.from("withdrawals").insert({
        user_id: user.id,
        wallet_id: walletData.id,
        amount: data.amount,
        bank_name: data.bank_name,
        account_name: data.account_name,
        account_number: data.account_number,
        status: "pending",
      });

      setSubmitting(false);

      if (insertError) {
        console.error("[useWithdrawals] submit error:", insertError.message);
        return { error: insertError.message };
      }

      await fetchWithdrawals();
      return { error: null };
    },
    [user, fetchWithdrawals]
  );

  const cancelWithdrawal = useCallback(
    async (id: string): Promise<{ error: string | null }> => {
      const { error: updateError } = await supabase
        .from("withdrawals")
        .update({ status: "rejected" })
        .eq("id", id)
        .eq("user_id", user?.id ?? "")
        .eq("status", "pending");

      if (updateError) {
        console.error("[useWithdrawals] cancel error:", updateError.message);
        return { error: updateError.message };
      }

      await fetchWithdrawals();
      return { error: null };
    },
    [user, fetchWithdrawals]
  );

  return {
    withdrawals,
    loading,
    submitting,
    error,
    refetch: fetchWithdrawals,
    submitWithdrawal,
    cancelWithdrawal,
  };
}
  