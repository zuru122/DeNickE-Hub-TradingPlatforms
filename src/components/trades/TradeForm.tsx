
import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../hooks/useAuth";
import { GiftCardSelector } from "./GiftCardSelector";
import { RateCalculator } from "./RateCalculator";
import { ImageUploader } from "./ImageUploader";
import type { UploadedFile } from "./ImageUploader";
import type { GiftCardRate, GiftCardCountry, GiftCardType } from "../../types";

type Step = 1 | 2 | 3;

interface StepConfig {
  id: Step;
  label: string;
  title: string;
}

const STEPS: StepConfig[] = [
  { id: 1, label: "Card Details", title: "Select Gift Card" },
  { id: 2, label: "Value & Rate", title: "Enter Card Value" },
  { id: 3, label: "Images", title: "Upload Images" },
];

export function TradeForm() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Step state
  const [step, setStep] = useState<Step>(1);

  // Form state
  const [brandId, setBrandId] = useState("");
  const [country, setCountry] = useState<GiftCardCountry | "">("");
  const [cardType, setCardType] = useState<GiftCardType | "">("");
  const [selectedRate, setSelectedRate] = useState<GiftCardRate | null>(null);
  const [cardValue, setCardValue] = useState(0);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [notes, setNotes] = useState("");

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const estimatedPayout =
    selectedRate && cardValue >= selectedRate.min_value && cardValue <= selectedRate.max_value
      ? cardValue * selectedRate.rate_per_dollar
      : 0;

  // Step 1 validation
  const step1Valid = Boolean(brandId && country && cardType);

  // Step 2 validation
  const step2Valid =
    selectedRate !== null &&
    cardValue >= selectedRate.min_value &&
    cardValue <= selectedRate.max_value;

  // Step 3 validation
  const step3Valid = files.filter((f) => f.type === "gift_card").length >= 1;

  const canProceed = step === 1 ? step1Valid : step === 2 ? step2Valid : step3Valid;

  const handleNext = () => {
    if (step < 3 && canProceed) setStep((s) => (s + 1) as Step);
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => (s - 1) as Step);
  };

  const uploadFiles = useCallback(
    async (tradeId: string): Promise<string | null> => {
      for (const uploadedFile of files) {
        const ext = uploadedFile.file.name.split(".").pop() ?? "jpg";
        const path = `${user!.id}/${tradeId}/${uploadedFile.type}_${Date.now()}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from("gift-card-images")
          .upload(path, uploadedFile.file, { upsert: false });

        if (uploadErr) {
          console.error("[TradeForm] upload error:", uploadErr.message);
          return `Failed to upload image: ${uploadErr.message}`;
        }

        const { data: urlData } = supabase.storage
          .from("gift-card-images")
          .getPublicUrl(path);

        const { error: insertErr } = await supabase.from("trade_images").insert({
          trade_id: tradeId,
          image_url: urlData.publicUrl,
          image_type: uploadedFile.type,
        });

        if (insertErr) {
          console.error("[TradeForm] trade_images insert error:", insertErr.message);
          return `Failed to save image record: ${insertErr.message}`;
        }
      }
      return null;
    },
    [files, user]
  );

  const handleSubmit = async () => {
    if (!user?.id || !selectedRate || !brandId || !country || !cardType) return;

    setSubmitting(true);
    setSubmitError(null);

    // Insert trade
    const { data: tradeData, error: tradeErr } = await supabase
      .from("trades")
      .insert({
        user_id: user.id,
        brand_id: brandId,
        rate_id: selectedRate.id,
        country,
        card_type: cardType,
        card_value: cardValue,
        estimated_payout: estimatedPayout,
        status: "pending",
        customer_notes: notes.trim() || null,
      })
      .select("id")
      .single();

    if (tradeErr || !tradeData) {
      setSubmitError(tradeErr?.message ?? "Failed to create trade.");
      setSubmitting(false);
      return;
    }

    const tradeId = tradeData.id as string;

    // Upload images
    const uploadError = await uploadFiles(tradeId);
    if (uploadError) {
      setSubmitError(uploadError);
      setSubmitting(false);
      return;
    }

    // Insert notification
    await supabase.from("notifications").insert({
      user_id: user.id,
      title: "Trade Submitted",
      message: "Your gift card trade has been submitted and is pending review.",
      category: "trade_submitted",
      reference_id: tradeId,
      reference_type: "trade",
    });

    setSubmitting(false);
    navigate(`/trades/${tradeId}`);
  };

  const progressPercent = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Step Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          {STEPS.map((s, idx) => (
            <div key={s.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    step > s.id
                      ? "bg-[#00A86B] text-white"
                      : step === s.id
                      ? "bg-[#0F4C81] text-white shadow-lg shadow-[#0F4C81]/30"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {step > s.id ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    s.id
                  )}
                </div>
                <span
                  className={`mt-1.5 text-xs font-semibold hidden sm:block transition-colors ${
                    step === s.id
                      ? "text-[#0F4C81] dark:text-blue-400"
                      : step > s.id
                      ? "text-[#00A86B] dark:text-green-400"
                      : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className="flex-1 h-0.5 mx-3 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700">
                  <div
                    className="h-full bg-[#0F4C81] transition-all duration-500 rounded-full"
                    style={{ width: step > s.id ? "100%" : "0%" }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Mobile progress bar */}
        <div className="sm:hidden mt-2">
          <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
            <div
              className="h-full bg-[#0F4C81] transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center">
            Step {step} of {STEPS.length}: {STEPS[step - 1].label}
          </p>
        </div>
      </div>

      {/* Form Card */}
      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
        {/* Card Header */}
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-[#0F4C81]/5 to-transparent dark:from-[#0F4C81]/10">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {STEPS[step - 1].title}
          </h2>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            {step === 1 && "Choose the gift card brand, country, and type."}
            {step === 2 && "Enter the card value to see your estimated payout."}
            {step === 3 && "Upload clear photos of your gift card. At least one image is required."}
          </p>
        </div>

        {/* Card Body */}
        <div className="p-6">
          {/* Step 1 */}
          {step === 1 && (
            <GiftCardSelector
              selectedBrandId={brandId}
              selectedCountry={country}
              selectedCardType={cardType}
              onBrandChange={setBrandId}
              onCountryChange={(c) => setCountry(c)}
              onCardTypeChange={(ct) => setCardType(ct)}
              onRateSelect={setSelectedRate}
              cardValue={cardValue}
              disabled={submitting}
            />
          )}

          {/* Step 2 */}
          {step === 2 && (
            <RateCalculator
              rate={selectedRate}
              cardValue={cardValue}
              onCardValueChange={setCardValue}
              estimatedPayout={estimatedPayout}
              disabled={submitting}
            />
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div className="space-y-5">
              <ImageUploader
                files={files}
                onChange={setFiles}
                maxFiles={6}
                disabled={submitting}
              />

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Additional Notes <span className="text-gray-400 font-normal text-xs">(optional)</span>
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional information about this trade..."
                  rows={3}
                  disabled={submitting}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] transition resize-none disabled:opacity-50"
                />
              </div>

              {/* Summary */}
              {selectedRate && (
                <div className="rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 p-4 space-y-2.5">
                  <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300">Trade Summary</h4>
                  <div className="space-y-2 text-sm">
                    {[
                      { label: "Card Value", value: `$${cardValue.toLocaleString()}` },
                      { label: "Rate", value: `₦${selectedRate.rate_per_dollar.toLocaleString()}/$` },
                      { label: "Country", value: country },
                      { label: "Card Type", value: cardType },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">{label}</span>
                        <span className="font-semibold text-gray-800 dark:text-white">{value}</span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Est. Payout</span>
                      <span className="font-black text-[#00A86B] dark:text-green-400">
                        ₦{estimatedPayout.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Submit Error */}
          {submitError && (
            <div className="mt-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 flex items-start gap-3">
              <svg className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-red-700 dark:text-red-400">{submitError}</p>
            </div>
          )}
        </div>

        {/* Card Footer – Navigation */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between gap-4 bg-gray-50/50 dark:bg-gray-800/50">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1 || submitting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={!canProceed || submitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F4C81] text-white text-sm font-bold hover:bg-[#0d3f6e] transition shadow-sm shadow-[#0F4C81]/30 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continue
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!step3Valid || submitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#00A86B] text-white text-sm font-bold hover:bg-[#008f5b] transition shadow-sm shadow-[#00A86B]/30 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Submitting…
                </>
              ) : (
                <>
                  Submit Trade
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <p className="mt-4 text-center text-xs text-gray-400 dark:text-gray-500">
        By submitting, you confirm the card details are accurate. Fraudulent submissions will be rejected and may result in account suspension.
      </p>
    </div>
  );
}
  