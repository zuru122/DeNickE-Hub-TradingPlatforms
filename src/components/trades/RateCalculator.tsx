
import type { GiftCardRate } from "../../types";

interface RateCalculatorProps {
  rate: GiftCardRate | null;
  cardValue: number;
  onCardValueChange: (value: number) => void;
  estimatedPayout: number;
  disabled?: boolean;
}

function formatCurrency(amount: number, currency = "NGN"): string {
  if (currency === "NGN") {
    return `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function RateCalculator({
  rate,
  cardValue,
  onCardValueChange,
  estimatedPayout,
  disabled = false,
}: RateCalculatorProps) {
  const hasRate = rate !== null;
  const isValueInRange =
    hasRate && cardValue >= rate!.min_value && cardValue <= rate!.max_value;
  const isValueEntered = cardValue > 0;

  const inputBase =
    "w-full rounded-xl border bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 transition disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <div className="space-y-5">
      {/* Card Value Input */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Card Value (USD) <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 font-semibold text-sm pointer-events-none">
            $
          </span>
          <input
            type="number"
            min={0}
            step={1}
            value={cardValue === 0 ? "" : cardValue}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              onCardValueChange(isNaN(val) ? 0 : val);
            }}
            placeholder="Enter card value"
            disabled={disabled}
            className={`${inputBase} pl-8 ${
              isValueEntered && hasRate && !isValueInRange
                ? "border-red-400 dark:border-red-600 focus:ring-red-400"
                : "border-gray-200 dark:border-gray-700 focus:ring-[#0F4C81]"
            }`}
          />
        </div>

        {/* Range hint */}
        {hasRate && (
          <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
            Accepted range for this rate:{" "}
            <span className="font-semibold text-[#0F4C81] dark:text-blue-400">
              ${rate!.min_value} – ${rate!.max_value}
            </span>
          </p>
        )}

        {/* Out-of-range warning */}
        {isValueEntered && hasRate && !isValueInRange && (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
            <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            Card value is outside the accepted range for this rate.
          </p>
        )}
      </div>

      {/* Rate Info Card */}
      {hasRate ? (
        <div className="rounded-xl border border-[#0F4C81]/20 dark:border-[#0F4C81]/40 bg-gradient-to-br from-[#0F4C81]/5 to-[#00A86B]/5 dark:from-[#0F4C81]/10 dark:to-[#00A86B]/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300">Rate Details</h4>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#00A86B]/10 text-[#00A86B] dark:bg-[#00A86B]/20 dark:text-green-400">
              Active Rate
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-white/70 dark:bg-gray-800/70 p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Rate per Dollar</p>
              <p className="text-base font-bold text-[#0F4C81] dark:text-blue-400">
                ₦{rate!.rate_per_dollar.toLocaleString()}
                <span className="text-xs font-normal text-gray-500 dark:text-gray-400">/$</span>
              </p>
            </div>
            <div className="rounded-lg bg-white/70 dark:bg-gray-800/70 p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Value Range</p>
              <p className="text-base font-bold text-gray-800 dark:text-white">
                ${rate!.min_value}–${rate!.max_value}
              </p>
            </div>
          </div>

          {/* Payout Preview */}
          <div className="rounded-xl bg-white dark:bg-gray-800 border border-[#00A86B]/30 dark:border-[#00A86B]/40 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Estimated Payout</p>
                <p
                  className={`text-2xl font-black transition-all duration-300 ${
                    isValueInRange && estimatedPayout > 0
                      ? "text-[#00A86B] dark:text-green-400"
                      : "text-gray-300 dark:text-gray-600"
                  }`}
                >
                  {isValueInRange && estimatedPayout > 0
                    ? formatCurrency(estimatedPayout, rate!.currency)
                    : "—"}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-[#00A86B]/10 dark:bg-[#00A86B]/20 flex items-center justify-center">
                <svg className="h-6 w-6 text-[#00A86B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>

            {isValueInRange && estimatedPayout > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <svg className="h-3.5 w-3.5 text-[#0F4C81] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>
                  ${cardValue} × ₦{rate!.rate_per_dollar.toLocaleString()}/$
                  {" = "}
                  {formatCurrency(estimatedPayout, rate!.currency)}
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-6 text-center">
          <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Select a gift card brand, country, type, and value to see the estimated payout.
          </p>
        </div>
      )}
    </div>
  );
}
  