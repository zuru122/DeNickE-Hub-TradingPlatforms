
import { useState, useEffect, useRef } from "react";
import { supabase } from "../../lib/supabase";

interface RateDisplay {
  id: string;
  brandName: string;
  country: string;
  cardType: string;
  minValue: number;
  maxValue: number;
  ratePer: number;
  currency: string;
}

const FALLBACK_RATES: RateDisplay[] = [
  { id: "1", brandName: "Amazon", country: "USA", cardType: "ecode", minValue: 100, maxValue: 499, ratePer: 1500, currency: "NGN" },
  { id: "2", brandName: "Amazon", country: "USA", cardType: "ecode", minValue: 500, maxValue: 9999, ratePer: 1520, currency: "NGN" },
  { id: "3", brandName: "iTunes", country: "USA", cardType: "ecode", minValue: 50, maxValue: 199, ratePer: 1450, currency: "NGN" },
  { id: "4", brandName: "Google Play", country: "USA", cardType: "ecode", minValue: 50, maxValue: 499, ratePer: 1430, currency: "NGN" },
  { id: "5", brandName: "Steam", country: "USA", cardType: "physical", minValue: 20, maxValue: 99, ratePer: 1400, currency: "NGN" },
  { id: "6", brandName: "eBay", country: "USA", cardType: "ecode", minValue: 100, maxValue: 499, ratePer: 1460, currency: "NGN" },
  { id: "7", brandName: "Visa", country: "USA", cardType: "physical", minValue: 100, maxValue: 499, ratePer: 1480, currency: "NGN" },
  { id: "8", brandName: "Nordstrom", country: "USA", cardType: "physical", minValue: 50, maxValue: 499, ratePer: 1390, currency: "NGN" },
];

function formatRate(r: RateDisplay): string {
  const range =
    r.minValue === r.maxValue ? `$${r.minValue}` : `$${r.minValue}–$${r.maxValue}`;
  return `${r.brandName} ${r.country} ${range} (${r.cardType})`;
}

export function ExchangeRatesTicker() {
  const [rates, setRates] = useState<RateDisplay[]>(FALLBACK_RATES);
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchRates() {
      const { data, error } = await supabase
        .from("gift_card_rates")
        .select("id, country, card_type, min_value, max_value, rate, currency, gift_card_brands(name)")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(20);

      if (!error && data && data.length > 0) {
        const mapped: RateDisplay[] = (data as unknown as Array<{
          id: string;
          country: string;
          card_type: string;
          min_value: number;
          max_value: number;
          rate: number;
          currency: string;
          gift_card_brands: { name: string } | null;
        }>).map((r) => ({
          id: r.id,
          brandName: r.gift_card_brands?.name ?? "Gift Card",
          country: r.country,
          cardType: r.card_type,
          minValue: r.min_value,
          maxValue: r.max_value,
          ratePer: r.rate,
          currency: r.currency ?? "NGN",
        }));
        setRates(mapped);
      }
    }

    fetchRates();
  }, []);

  const displayRates = [...rates, ...rates];

  return (
    <section className="bg-[#0F4C81] py-3 overflow-hidden">
      <div className="flex items-center">
        <div className="flex-shrink-0 bg-[#00A86B] text-white text-xs font-bold uppercase tracking-widest px-4 py-2 mr-4 z-10">
          Live Rates
        </div>

        <div
          className="flex-1 overflow-hidden relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#0F4C81] to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#0F4C81] to-transparent z-10 pointer-events-none" />

          <div
            ref={trackRef}
            className="flex gap-0 whitespace-nowrap"
            style={{
              animation: isPaused ? "none" : "ticker-scroll 40s linear infinite",
            }}
          >
            {displayRates.map((rate, idx) => (
              <div
                key={`${rate.id}-${idx}`}
                className="inline-flex items-center gap-3 px-6 text-sm"
              >
                <span className="text-white/70 font-medium">{formatRate(rate)}</span>
                <span className="text-[#F5B041] font-bold">
                  ₦{rate.ratePer.toLocaleString()}/$
                </span>
                <span className="text-white/30">•</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ticker-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
}
  