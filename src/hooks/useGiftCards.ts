
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import type { GiftCardBrand, GiftCardRate } from "../types";

interface UseGiftCardsReturn {
  brands: GiftCardBrand[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createBrand: (data: CreateBrandData) => Promise<{ error: string | null }>;
  updateBrand: (id: string, data: Partial<CreateBrandData>) => Promise<{ error: string | null }>;
  toggleBrandStatus: (id: string, isActive: boolean) => Promise<{ error: string | null }>;
  deleteBrand: (id: string) => Promise<{ error: string | null }>;
  getBrandWithRates: (id: string) => Promise<{ data: GiftCardBrand | null; error: string | null }>;
}

interface CreateBrandData {
  name: string;
  description?: string;
  logo_url?: string;
  supported_countries?: string[];
  is_active?: boolean;
}

export function useGiftCards(): UseGiftCardsReturn {
  const [brands, setBrands] = useState<GiftCardBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBrands = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("gift_card_brands")
      .select(`
        *,
        gift_card_rates (*)
      `)
      .order("name", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      console.error("[useGiftCards] fetch error:", fetchError.message);
    } else {
      setBrands((data as GiftCardBrand[]) ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  const createBrand = useCallback(async (data: CreateBrandData): Promise<{ error: string | null }> => {
    const { error: insertError } = await supabase
      .from("gift_card_brands")
      .insert({
        name: data.name,
        description: data.description ?? null,
        logo_url: data.logo_url ?? null,
        supported_countries: data.supported_countries ?? [],
        is_active: data.is_active ?? true,
      });

    if (insertError) {
      console.error("[useGiftCards] createBrand error:", insertError.message);
      return { error: insertError.message };
    }

    await fetchBrands();
    return { error: null };
  }, [fetchBrands]);

  const updateBrand = useCallback(async (
    id: string,
    data: Partial<CreateBrandData>
  ): Promise<{ error: string | null }> => {
    const { error: updateError } = await supabase
      .from("gift_card_brands")
      .update(data)
      .eq("id", id);

    if (updateError) {
      console.error("[useGiftCards] updateBrand error:", updateError.message);
      return { error: updateError.message };
    }

    await fetchBrands();
    return { error: null };
  }, [fetchBrands]);

  const toggleBrandStatus = useCallback(async (
    id: string,
    isActive: boolean
  ): Promise<{ error: string | null }> => {
    const { error: toggleError } = await supabase
      .from("gift_card_brands")
      .update({ is_active: isActive })
      .eq("id", id);

    if (toggleError) {
      console.error("[useGiftCards] toggleBrandStatus error:", toggleError.message);
      return { error: toggleError.message };
    }

    await fetchBrands();
    return { error: null };
  }, [fetchBrands]);

  const deleteBrand = useCallback(async (id: string): Promise<{ error: string | null }> => {
    const { error: deleteError } = await supabase
      .from("gift_card_brands")
      .delete()
      .eq("id", id);

    if (deleteError) {
      console.error("[useGiftCards] deleteBrand error:", deleteError.message);
      return { error: deleteError.message };
    }

    await fetchBrands();
    return { error: null };
  }, [fetchBrands]);

  const getBrandWithRates = useCallback(async (
    id: string
  ): Promise<{ data: GiftCardBrand | null; error: string | null }> => {
    const { data, error: fetchError } = await supabase
      .from("gift_card_brands")
      .select(`
        *,
        gift_card_rates (*)
      `)
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      console.error("[useGiftCards] getBrandWithRates error:", fetchError.message);
      return { data: null, error: fetchError.message };
    }

    return { data: data as GiftCardBrand | null, error: null };
  }, []);

  return {
    brands,
    loading,
    error,
    refetch: fetchBrands,
    createBrand,
    updateBrand,
    toggleBrandStatus,
    deleteBrand,
    getBrandWithRates,
  };
}
  