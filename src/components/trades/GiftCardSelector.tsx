
import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import type { GiftCardBrand, GiftCardRate, GiftCardCountry, GiftCardType } from "../../types";

interface GiftCardSelectorProps {
  selectedBrandId: string;
  selectedCountry: GiftCardCountry | "";
  selectedCardType: GiftCardType | "";
  onBrandChange: (brandId: string) => void;
  onCountryChange: (country: GiftCardCountry) => void;
  onCardTypeChange: (cardType: GiftCardType) => void;
  onRateSelect: (rate: GiftCardRate | null) => void;
  cardValue: number;
  disabled?: boolean;
}

const COUNTRIES: GiftCardCountry[] = ["USA", "UK", "Canada", "Australia", "Germany", "France", "Italy", "Spain", "Other"];
const CARD_TYPES: GiftCardType[] = ["physical", "ecode"];

export function GiftCardSelector({
  selectedBrandId,
  selectedCountry,
  selectedCardType,
  onBrandChange,
  onCountryChange,
  onCardTypeChange,
  onRateSelect,
  cardValue,
  disabled = false,
}: GiftCardSelectorProps) {
  const [brands, setBrands] = useState<GiftCardBrand[]>([]);
  const [rates, setRates] = useState<GiftCardRate[]>([]);
  const [loadingBrands, setLoadingBrands] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch active brands on mount
  useEffect(() => {
    let mounted = true;
    async function fetchBrands() {
      setLoadingBrands(true);
      const { data, error: fetchErr } = await supabase
        .from("gift_card_brands")
        .select("*")
        .eq("is_active", true)
        .order("name", { ascending: true });

      if (!mounted) return;
      if (fetchErr) {
        setError(fetchErr.message);
      } else {
        setBrands((data as GiftCardBrand[]) ?? []);
      }
      setLoadingBrands(false);
    }
    fetchBrands();
    return () => { mounted = false; };
  }, []);

  // Fetch rates when brand changes
  useEffect(() => {
    if (!selectedBrandId) {
      setRates([]);
      onRateSelect(null);
      return;
    }

    let mounted = true;
    async function fetchRates() {
      const { data, error: fetchErr } = await supabase
        .from("gift_card_rates")
        .select("*, brand:gift_card_brands(*)")
        .eq("brand_id", selectedBrandId)
        .eq("is_active", true);

      if (!mounted) return;
      if (fetchErr) {
        console.error("[GiftCardSelector] rates fetch error:", fetchErr.message);
        setRates([]);
      } else {
        setRates((data as GiftCardRate[]) ?? []);
      }
    }
    fetchRates();
    return () => { mounted = false; };
  }, [selectedBrandId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-evaluate matching rate when country, card type, or card value changes
  useEffect(() => {
    if (!selectedBrandId || !selectedCountry || !selectedCardType || cardValue <= 0) {
      onRateSelect(null);
      return;
    }

    const matched = rates.find(
      (r) =>
        r.country === selectedCountry &&
        r.card_type === selectedCardType &&
        cardValue >= r.min_value &&
        cardValue <= r.max_value
    );
    onRateSelect(matched ?? null);
  }, [rates, selectedCountry, selectedCardType, cardValue, selectedBrandId]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedBrand = brands.find((b) => b.id === selectedBrandId);

  // Derive available countries/card-types from loaded rates
  const availableCountries = [...new Set(rates.map((r) => r.country))];
  const availableCardTypes = [...new Set(
    rates
      .filter((r) => !selectedCountry || r.country === selectedCountry)
      .map((r) => r.card_type)
  )];

  const baseInput =
    "w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81] transition disabled:opacity-50 disabled:cursor-not-allowed";

  if (loadingBrands) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 rounded-xl bg-gray-200 dark:bg-gray-700" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 text-sm text-red-600 dark:text-red-400">
        Failed to load gift card brands: {error}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Brand */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Gift Card Brand <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {brands.map((brand) => (
            <button
              key={brand.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                onBrandChange(brand.id);
                onCountryChange("" as GiftCardCountry);
                onCardTypeChange("" as GiftCardType);
              }}
              className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 text-center ${
                selectedBrandId === brand.id
                  ? "border-[#0F4C81] bg-[#0F4C81]/5 dark:bg-[#0F4C81]/20 shadow-sm"
                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-[#0F4C81]/50 hover:bg-gray-50 dark:hover:bg-gray-700"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {brand.logo_url ? (
                <img
                  src={brand.logo_url}
                  alt={brand.name}
                  className="h-8 w-auto object-contain"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                />
              ) : (
                <div className="h-8 w-8 rounded-lg bg-[#0F4C81] flex items-center justify-center text-white text-xs font-bold">
                  {brand.name.charAt(0)}
                </div>
              )}
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 leading-tight">
                {brand.name}
              </span>
              {selectedBrandId === brand.id && (
                <span className="absolute top-2 right-2 h-4 w-4 rounded-full bg-[#0F4C81] flex items-center justify-center">
                  <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
            </button>
          ))}
        </div>
        {brands.length === 0 && (
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            No active gift card brands available at the moment.
          </p>
        )}
      </div>

      {/* Country */}
      {selectedBrandId && (
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Country <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedCountry}
            onChange={(e) => {
              onCountryChange(e.target.value as GiftCardCountry);
              onCardTypeChange("" as GiftCardType);
            }}
            disabled={disabled}
            className={baseInput}
          >
            <option value="">Select country</option>
            {(availableCountries.length > 0 ? availableCountries : COUNTRIES).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {selectedBrand && availableCountries.length === 0 && (
            <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
              No rates configured for {selectedBrand.name} yet.
            </p>
          )}
        </div>
      )}

      {/* Card Type */}
      {selectedBrandId && selectedCountry && (
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Card Type <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-3">
            {(availableCardTypes.length > 0 ? availableCardTypes : CARD_TYPES).map((ct) => (
              <button
                key={ct}
                type="button"
                disabled={disabled}
                onClick={() => onCardTypeChange(ct as GiftCardType)}
                className={`flex-1 rounded-xl border-2 py-3 text-sm font-semibold transition-all duration-200 ${
                  selectedCardType === ct
                    ? "border-[#0F4C81] bg-[#0F4C81] text-white shadow-sm"
                    : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:border-[#0F4C81]/50"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {ct === "physical" ? "Physical" : "E-code"}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
  