
import { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";
import { useGiftCards } from "../hooks/useGiftCards";
import { useExchangeRates } from "../hooks/useExchangeRates";
import DashboardLayout from "../components/layout/DashboardLayout";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Spinner from "../components/ui/Spinner";
import type { GiftCardBrand, GiftCardRate, GiftCardCountry, GiftCardType } from "../types";

const COUNTRIES: GiftCardCountry[] = ["USA", "UK", "Canada", "Australia", "Germany", "France", "Italy", "Spain", "Other"];
const CARD_TYPES: GiftCardType[] = ["Physical", "E-code"];

function formatCurrency(amount: number, currency = "USD") {
  if (currency === "USD") return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

interface UploadedFile {
  file: File;
  preview: string;
  type: "gift_card" | "receipt";
}

export default function SubmitTradePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { brands, loading: brandsLoading } = useGiftCards();
  const { rates, loading: ratesLoading } = useExchangeRates();

  const [selectedBrand, setSelectedBrand] = useState<GiftCardBrand | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<GiftCardCountry | "">("");
  const [selectedCardType, setSelectedCardType] = useState<GiftCardType | "">("");
  const [cardValue, setCardValue] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [matchingRate, setMatchingRate] = useState<GiftCardRate | null>(null);
  const [estimatedPayout, setEstimatedPayout] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  const giftCardInputRef = useRef<HTMLInputElement>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);

  const activeBrands = brands.filter((b) => b.is_active);

  // Compute matching rate whenever selections change
  useEffect(() => {
    if (!selectedBrand || !selectedCountry || !selectedCardType || !cardValue) {
      setMatchingRate(null);
      setEstimatedPayout(null);
      return;
    }

    const numValue = parseFloat(cardValue);
    if (isNaN(numValue) || numValue <= 0) {
      setMatchingRate(null);
      setEstimatedPayout(null);
      return;
    }

    const brandRates = rates.filter(
      (r) =>
        r.brand_id === selectedBrand.id &&
        r.country === selectedCountry &&
        r.card_type === selectedCardType &&
        r.is_active
    );

    const matched = brandRates.find(
      (r) => numValue >= r.min_value && numValue <= r.max_value
    );

    if (matched) {
      setMatchingRate(matched);
      setEstimatedPayout(numValue * matched.rate_per_dollar);
    } else {
      setMatchingRate(null);
      setEstimatedPayout(null);
    }
  }, [selectedBrand, selectedCountry, selectedCardType, cardValue, rates]);

  const handleBrandChange = useCallback(
    (brandId: string) => {
      const brand = activeBrands.find((b) => b.id === brandId) ?? null;
      setSelectedBrand(brand);
      setSelectedCountry("");
      setSelectedCardType("");
      setCardValue("");
      setMatchingRate(null);
      setEstimatedPayout(null);
    },
    [activeBrands]
  );

  const handleFileSelect = useCallback(
    (files: FileList | null, type: "gift_card" | "receipt") => {
      if (!files) return;
      const newFiles: UploadedFile[] = [];
      Array.from(files).forEach((file) => {
        if (!file.type.startsWith("image/")) return;
        if (file.size > 10 * 1024 * 1024) return; // 10 MB limit
        const preview = URL.createObjectURL(file);
        newFiles.push({ file, preview, type });
      });
      setUploadedFiles((prev) => [...prev, ...newFiles]);
    },
    []
  );

  const removeFile = useCallback((index: number) => {
    setUploadedFiles((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  }, []);

  const canProceedStep1 =
    selectedBrand &&
    selectedCountry &&
    selectedCardType &&
    cardValue &&
    parseFloat(cardValue) > 0 &&
    matchingRate;

  const canProceedStep2 =
    uploadedFiles.filter((f) => f.type === "gift_card").length > 0;

  const handleSubmit = async () => {
    if (!user || !selectedBrand || !matchingRate || !canProceedStep1 || !canProceedStep2) return;

    setSubmitting(true);
    setError(null);

    try {
      // 1. Create the trade record
      const { data: trade, error: tradeError } = await supabase
        .from("trades")
        .insert({
          user_id: user.id,
          brand_id: selectedBrand.id,
          rate_id: matchingRate.id,
          country: selectedCountry,
          card_type: selectedCardType,
          card_value: parseFloat(cardValue),
          estimated_payout: estimatedPayout ?? 0,
          status: "pending",
          customer_notes: notes || null,
        })
        .select()
        .single();

      if (tradeError || !trade) {
        throw new Error(tradeError?.message ?? "Failed to create trade");
      }

      // 2. Upload images
      for (const uf of uploadedFiles) {
        const ext = uf.file.name.split(".").pop() ?? "jpg";
        const filePath = `${user.id}/${trade.id}/${uf.type}-${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("gift-card-images")
          .upload(filePath, uf.file, { upsert: false });

        if (uploadError) {
          console.error("[SubmitTrade] upload error:", uploadError.message);
          continue;
        }

        const { data: urlData } = supabase.storage
          .from("gift-card-images")
          .getPublicUrl(filePath);

        if (urlData?.publicUrl) {
          await supabase.from("trade_images").insert({
            trade_id: trade.id,
            image_url: urlData.publicUrl,
            image_type: uf.type,
          });
        }
      }

      // 3. Create notification
      await supabase.from("notifications").insert({
        user_id: user.id,
        title: "Trade Submitted",
        message: `Your ${selectedBrand.name} gift card trade of $${cardValue} has been submitted and is pending review.`,
        category: "trade_submitted",
        reference_id: trade.id,
        reference_type: "trade",
        is_read: false,
      });

      navigate(`/trades/${trade.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (brandsLoading || ratesLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Submit Gift Card</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Sell your gift card and get paid directly to your wallet.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-0 mb-8">
          {[
            { num: 1, label: "Card Details" },
            { num: 2, label: "Upload Images" },
            { num: 3, label: "Review & Submit" },
          ].map((s, idx) => (
            <div key={s.num} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    step > s.num
                      ? "bg-green-500 text-white"
                      : step === s.num
                      ? "bg-[#0F4C81] text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {step > s.num ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    s.num
                  )}
                </div>
                <span className={`mt-1 text-xs font-medium ${step === s.num ? "text-[#0F4C81]" : "text-gray-400"}`}>
                  {s.label}
                </span>
              </div>
              {idx < 2 && (
                <div
                  className={`flex-1 h-0.5 mx-2 mb-4 transition-colors ${
                    step > s.num ? "bg-green-500" : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Card Details */}
        {step === 1 && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Card Details</h2>

            <div className="space-y-5">
              {/* Brand */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Gift Card Brand <span className="text-red-500">*</span>
                </label>
                <Select
                  value={selectedBrand?.id ?? ""}
                  onChange={(e) => handleBrandChange(e.target.value)}
                >
                  <option value="">Select a brand...</option>
                  {activeBrands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
                {activeBrands.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">No active gift card brands available.</p>
                )}
              </div>

              {/* Country */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Country <span className="text-red-500">*</span>
                </label>
                <Select
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value as GiftCardCountry)}
                  disabled={!selectedBrand}
                >
                  <option value="">Select country...</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>

              {/* Card Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Card Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {CARD_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedCardType(type)}
                      disabled={!selectedBrand}
                      className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${
                        selectedCardType === type
                          ? "border-[#0F4C81] bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-[#0F4C81]/20"
                          : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300"
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {type === "Physical" ? "🖨️" : "💻"} {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Card Value */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Card Value (USD) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">$</span>
                  <Input
                    type="number"
                    min="1"
                    step="0.01"
                    value={cardValue}
                    onChange={(e) => setCardValue(e.target.value)}
                    placeholder="0.00"
                    disabled={!selectedCardType}
                    className="pl-7"
                  />
                </div>
              </div>

              {/* Rate & Payout Preview */}
              {cardValue && parseFloat(cardValue) > 0 && (
                <div
                  className={`rounded-xl p-4 border ${
                    matchingRate
                      ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                      : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                  }`}
                >
                  {matchingRate ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm font-medium text-green-700 dark:text-green-400">Rate Available</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 mt-2">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Exchange Rate</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            ₦{matchingRate.rate_per_dollar.toLocaleString()}/$
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Estimated Payout</p>
                          <p className="text-lg font-bold text-[#00A86B]">
                            {estimatedPayout !== null ? formatNaira(estimatedPayout) : "—"}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Valid for ${matchingRate.min_value}–${matchingRate.max_value} range
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-red-700 dark:text-red-400">No rate available</p>
                        <p className="text-xs text-red-600 dark:text-red-500 mt-0.5">
                          We don't currently have a rate for this combination. Please try a different value or card type.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Additional Notes <span className="text-gray-400">(optional)</span>
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Any additional information about your card..."
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-transparent resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <Button
                onClick={() => setStep(2)}
                disabled={!canProceedStep1}
                className="px-6"
              >
                Next: Upload Images
                <svg className="ml-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Button>
            </div>
          </Card>
        )}

        {/* Step 2: Upload Images */}
        {step === 2 && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Upload Images</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Upload clear photos of your gift card. At least one gift card image is required.
            </p>

            <div className="space-y-6">
              {/* Gift Card Images */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Gift Card Images <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-gray-400">
                    {uploadedFiles.filter((f) => f.type === "gift_card").length} uploaded
                  </span>
                </div>
                <div
                  onClick={() => giftCardInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center cursor-pointer hover:border-[#0F4C81] transition-colors"
                >
                  <svg className="mx-auto w-10 h-10 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="text-[#0F4C81] font-medium">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-400 mt-1">PNG, JPG, WebP up to 10MB</p>
                </div>
                <input
                  ref={giftCardInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files, "gift_card")}
                />
              </div>

              {/* Receipt Images */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Receipt <span className="text-gray-400">(optional)</span>
                  </label>
                  <span className="text-xs text-gray-400">
                    {uploadedFiles.filter((f) => f.type === "receipt").length} uploaded
                  </span>
                </div>
                <div
                  onClick={() => receiptInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-4 text-center cursor-pointer hover:border-gray-300 transition-colors"
                >
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    <span className="text-[#0F4C81] font-medium">Upload receipt</span> (optional)
                  </p>
                </div>
                <input
                  ref={receiptInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files, "receipt")}
                />
              </div>

              {/* Preview Grid */}
              {uploadedFiles.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Uploaded Files</p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {uploadedFiles.map((uf, idx) => (
                      <div key={idx} className="relative group rounded-xl overflow-hidden aspect-square bg-gray-100 dark:bg-gray-800">
                        <img
                          src={uf.preview}
                          alt={`Upload ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            className="bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 py-0.5 px-1">
                          <p className="text-[10px] text-white text-center truncate">
                            {uf.type === "gift_card" ? "Card" : "Receipt"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between mt-6">
              <Button variant="outline" onClick={() => setStep(1)}>
                <svg className="mr-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </Button>
              <Button onClick={() => setStep(3)} disabled={!canProceedStep2} className="px-6">
                Next: Review
                <svg className="ml-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Button>
            </div>
          </Card>
        )}

        {/* Step 3: Review & Submit */}
        {step === 3 && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Review & Submit</h2>

            <div className="space-y-4">
              {/* Summary */}
              <div className="rounded-xl bg-gray-50 dark:bg-gray-800/60 p-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Brand</span>
                  <span className="font-medium text-gray-900 dark:text-white">{selectedBrand?.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Country</span>
                  <span className="font-medium text-gray-900 dark:text-white">{selectedCountry}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Card Type</span>
                  <span className="font-medium text-gray-900 dark:text-white">{selectedCardType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Card Value</span>
                  <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(parseFloat(cardValue))}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Exchange Rate</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    ₦{matchingRate?.rate_per_dollar.toLocaleString()}/$
                  </span>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Estimated Payout</span>
                  <span className="text-lg font-bold text-[#00A86B]">
                    {estimatedPayout !== null ? formatNaira(estimatedPayout) : "—"}
                  </span>
                </div>
              </div>

              {/* Images summary */}
              <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Attached Files ({uploadedFiles.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {uploadedFiles.map((uf, idx) => (
                    <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                      <img src={uf.preview} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              {notes && (
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{notes}</p>
                </div>
              )}

              {/* Disclaimer */}
              <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4">
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  <strong>Note:</strong> The estimated payout is based on current rates and may differ from the final amount.
                  Our team will verify your card before crediting your wallet. Fraudulent submissions will be rejected and may lead to account suspension.
                </p>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4">
                  <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between mt-6">
              <Button variant="outline" onClick={() => setStep(2)} disabled={submitting}>
                <svg className="mr-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </Button>
              <Button onClick={handleSubmit} disabled={submitting} className="px-8">
                {submitting ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Trade
                    <svg className="ml-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </>
                )}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
  