
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import type { Trade, TradeStatus, SubmitTradeInput } from "../types";

interface UseTradesOptions {
  userId?: string;
  status?: TradeStatus;
  adminView?: boolean;
}

interface UseTradesReturn {
  trades: Trade[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  submitTrade: (
    input: SubmitTradeInput,
    imageFiles: File[],
    receiptFile?: File
  ) => Promise<{ data: Trade | null; error: string | null }>;
  updateTradeStatus: (
    tradeId: string,
    status: TradeStatus,
    adminNotes?: string,
    actualPayout?: number
  ) => Promise<{ error: string | null }>;
  getTrade: (tradeId: string) => Promise<{ data: Trade | null; error: string | null }>;
}

export function useTrades(options: UseTradesOptions = {}): UseTradesReturn {
  const { userId, status, adminView = false } = options;
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrades = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from("trades")
        .select(
          `
          *,
          gift_card_brands (id, name, logo_url),
          gift_card_rates (id, country, card_type, min_value, max_value, rate_per_dollar, currency),
          trade_images (id, trade_id, image_url, image_type, created_at)
          `
        )
        .order("created_at", { ascending: false });

      if (!adminView && userId) {
        query = query.eq("user_id", userId);
      }

      if (status) {
        query = query.eq("status", status);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        console.error("[useTrades] fetch error:", fetchError.message);
        setError(fetchError.message);
        setTrades([]);
      } else {
        setTrades((data as Trade[]) ?? []);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to fetch trades";
      console.error("[useTrades] unexpected error:", msg);
      setError(msg);
      setTrades([]);
    } finally {
      setLoading(false);
    }
  }, [userId, status, adminView]);

  useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  const uploadTradeImage = async (
    file: File,
    tradeId: string,
    imageType: "gift_card" | "receipt"
  ): Promise<string | null> => {
    const ext = file.name.split(".").pop();
    const bucket = imageType === "receipt" ? "receipts" : "gift-card-images";
    const path = `${tradeId}/${imageType}_${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: false });

    if (uploadError) {
      console.error("[useTrades] image upload error:", uploadError.message);
      return null;
    }

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);
    return urlData?.publicUrl ?? null;
  };

  const submitTrade = useCallback(
    async (
      input: SubmitTradeInput,
      imageFiles: File[],
      receiptFile?: File
    ): Promise<{ data: Trade | null; error: string | null }> => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          return { data: null, error: "You must be logged in to submit a trade." };
        }

        const { data: tradeData, error: insertError } = await supabase
          .from("trades")
          .insert({
            user_id: user.id,
            brand_id: input.brand_id,
            rate_id: input.rate_id,
            country: input.country,
            card_type: input.card_type,
            card_value: input.card_value,
            estimated_payout: input.estimated_payout,
            notes: input.notes ?? null,
            status: "pending",
          })
          .select()
          .single();

        if (insertError) {
          console.error("[useTrades] insert error:", insertError.message);
          return { data: null, error: insertError.message };
        }

        const trade = tradeData as Trade;

        // Upload gift card images
        const imageInserts: { trade_id: string; image_url: string; image_type: string }[] = [];

        for (const file of imageFiles) {
          const url = await uploadTradeImage(file, trade.id, "gift_card");
          if (url) {
            imageInserts.push({ trade_id: trade.id, image_url: url, image_type: "gift_card" });
          }
        }

        // Upload receipt if provided
        if (receiptFile) {
          const url = await uploadTradeImage(receiptFile, trade.id, "receipt");
          if (url) {
            imageInserts.push({ trade_id: trade.id, image_url: url, image_type: "receipt" });
          }
        }

        if (imageInserts.length > 0) {
          const { error: imgError } = await supabase.from("trade_images").insert(imageInserts);
          if (imgError) {
            console.error("[useTrades] trade_images insert error:", imgError.message);
          }
        }

        await fetchTrades();
        return { data: trade, error: null };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to submit trade";
        console.error("[useTrades] submitTrade error:", msg);
        return { data: null, error: msg };
      }
    },
    [fetchTrades]
  );

  const updateTradeStatus = useCallback(
    async (
      tradeId: string,
      status: TradeStatus,
      adminNotes?: string,
      actualPayout?: number
    ): Promise<{ error: string | null }> => {
      try {
        const updates: Record<string, unknown> = {
          status,
          updated_at: new Date().toISOString(),
        };

        if (adminNotes !== undefined) updates.admin_notes = adminNotes;
        if (actualPayout !== undefined) updates.actual_payout = actualPayout;

        const { error: updateError } = await supabase
          .from("trades")
          .update(updates)
          .eq("id", tradeId);

        if (updateError) {
          console.error("[useTrades] updateTradeStatus error:", updateError.message);
          return { error: updateError.message };
        }

        await fetchTrades();
        return { error: null };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to update trade status";
        console.error("[useTrades] updateTradeStatus error:", msg);
        return { error: msg };
      }
    },
    [fetchTrades]
  );

  const getTrade = useCallback(
    async (tradeId: string): Promise<{ data: Trade | null; error: string | null }> => {
      try {
        const { data, error: fetchError } = await supabase
          .from("trades")
          .select(
            `
            *,
            gift_card_brands (id, name, logo_url),
            gift_card_rates (id, country, card_type, min_value, max_value, rate_per_dollar, currency),
            trade_images (id, trade_id, image_url, image_type, created_at),
            profiles (id, full_name, email, phone)
            `
          )
          .eq("id", tradeId)
          .single();

        if (fetchError) {
          console.error("[useTrades] getTrade error:", fetchError.message);
          return { data: null, error: fetchError.message };
        }

        return { data: data as Trade, error: null };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to fetch trade";
        console.error("[useTrades] getTrade error:", msg);
        return { data: null, error: msg };
      }
    },
    []
  );

  return {
    trades,
    loading,
    error,
    refetch: fetchTrades,
    submitTrade,
    updateTradeStatus,
    getTrade,
  };
}
  