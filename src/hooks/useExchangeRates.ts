
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import type { GiftCardRate } from "../types";

interface UseExchangeRatesReturn {
  rates: GiftCardRate[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  getRatesForBrand: (brandId: string) => GiftCardRate[];
  calculatePayout: (brandId: string, country: string, cardType: string, amount: number) => number | null;
  createRate: (data: CreateRateData) => Promise<{ error: string | null }>;
  updateRate: (id: string, data: Partial<CreateRateData>) => Promise<{ error: string | null }>;
  deleteRate: (id: string) => Promise<{ error: string | null }>;
}

interface CreateRateData {
  brand_id: string;
  country: string;
  card_type: string;
  min_value: number;
  max_value: number;
  rate_per_dollar: number;
  is_active?: boolean;
}

export function useExchangeRates(): UseExchangeRatesReturn {
  const [rates, setRates] = useState<GiftCardRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRates = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("gift_card_rates")
      .select(`
        *,
        gift_card_brands (id, name, logo_url)
      `)
      .order("brand_id", { ascending: true })
      .order("min_value", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      console.error("[useExchangeRates] fetch error:", fetchError.message);
    } else {
      setRates((data as GiftCardRate[]) ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const getRatesForBrand = useCallback(
    (brandId: string): GiftCardRate[] => {
      return rates.filter((r) => r.brand_id === brandId && r.is_active);
    },
    [rates]
  );

  const calculatePayout = useCallback(
    (brandId: string, country: string, cardType: string, amount: number): number | null => {
      const matchingRates = rates.filter(
        (r) =>
          r.brand_id === brandId &&
          r.country.toLowerCase() === country.toLowerCase() &&
          r.card_type.toLowerCase() === cardType.toLowerCase() &&
          r.is_active &&
          amount >= r.min_value &&
          amount <= r.max_value
      );

      if (matchingRates.length === 0) return null;

      // Use the best matching rate (highest rate_per_dollar for the range)
      const bestRate = matchingRates.reduce((best, current) =>
        current.rate_per_dollar > best.rate_per_dollar ? current : best
      );

      return amount * bestRate.rate_per_dollar;
    },
    [rates]
  );

  const createRate = useCallback(async (
    data: CreateRateData
  ): Promise<{ error: string | null }> => {
    const { error: insertError } = await supabase
      .from("gift_card_rates")
      .insert({
        brand_id: data.brand_id,
        country: data.country,
        card_type: data.card_type,
        min_value: data.min_value,
        max_value: data.max_value,
        rate_per_dollar: data.rate_per_dollar,
        is_active: data.is_active ?? true,
      });

    if (insertError) {
      console.error("[useExchangeRates] createRate error:", insertError.message);
      return { error: insertError.message };
    }

    await fetchRates();
    return { error: null };
  }, [fetchRates]);

  const updateRate = useCallback(async (
    id: string,
    data: Partial<CreateRateData>
  ): Promise<{ error: string | null }> => {
    const { error: updateError } = await supabase
      .from("gift_card_rates")
      .update(data)
      .eq("id", id);

    if (updateError) {
      console.error("[useExchangeRates] updateRate error:", updateError.message);
      return { error: updateError.message };
    }

    await fetchRates();
    return { error: null };
  }, [fetchRates]);

  const deleteRate = useCallback(async (id: string): Promise<{ error: string | null }> => {
    const { error: deleteError } = await supabase
      .from("gift_card_rates")
      .delete()
      .eq("id", id);

    if (deleteError) {
      console.error("[useExchangeRates] deleteRate error:", deleteError.message);
      return { error: deleteError.message };
    }

    await fetchRates();
    return { error: null };
  }, [fetchRates]);

  return {
    rates,
    loading,
    error,
    refetch: fetchRates,
    getRatesForBrand,
    calculatePayout,
    createRate,
    updateRate,
    deleteRate,
  };
}
  