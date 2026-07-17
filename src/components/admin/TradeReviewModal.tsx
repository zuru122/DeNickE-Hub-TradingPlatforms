
import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../hooks/useAuth";
import type { Trade, TradeStatus } from "../../types";
import { TradeStatusBadge } from "./TradeStatusBadge";

interface TradeReviewModalProps {
  trade: Trade | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

const STATUS_OPTIONS: { value: TradeStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "paid", label: "Paid" },
];

export function TradeReviewModal({ trade, isOpen, onClose, onUpdated }: TradeReviewModalProps) {
  const { user } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState<TradeStatus>("pending");
  const [adminNotes, setAdminNotes] = useState("");
  const [actualPayout, setActualPayout] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  useEffect(() => {
    if (trade) {
      setSelectedStatus(trade.status);
      setAdminNotes(trade.admin_notes ?? "");
      setActualPayout(trade.actual_payout != null ? String(trade.actual_payout) : "");
      setError(null);
    }
  }, [trade]);

  if (!isOpen || !trade) return null;

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(amount);

  const handleSubmit = async () => {
    if (!user?.id) return;
    setSubmitting(true);
    setError(null);

    const payout = actualPayout !== "" ? parseFloat(actualPayout) : null;

    const { error: updateError } = await supabase
      .from("trades")
      .update({
        status: selectedStatus,
        admin_notes: adminNotes || null,
        actual_payout: payout,
      })
      .eq("id", trade.id);

    if (updateError) {
      setError(updateError.message);
      setSubmitting(false);
      return;
    }

    // Credit wallet when approving or marking as paid
    if (
      (selectedStatus === "approved" || selectedStatus === "paid") &&
      trade.status !== "approved" &&
      trade.status !== "paid"
    ) {
      const creditAmount = payout ?? trade.estimated_payout;

      const { data: walletData, error: walletErr } = await supabase
        .from("wallets")
        .select("id, balance")
        .eq("user_id", trade.user_id)
        .maybeSingle();

      if (walletErr) {
        console.error("[TradeReviewModal] wallet fetch error:", walletErr.message);
      } else if (walletData) {
        const newBalance = (walletData.balance ?? 0) + creditAmount;

        await supabase
          .from("wallets")
          .update({ balance: newBalance, updated_at: new Date().toISOString() })
          .eq("id", walletData.id);

        await supabase.from("wallet_transactions").insert({
          wallet_id: walletData.id,
          user_id: trade.user_id,
          amount: creditAmount,
          type: "credit",
          reference_id: trade.id,
          description: `Trade payout for gift card — ${formatCurrency(creditAmount)}`,
        });
      }

      await supabase.from("notifications").insert({
        user_id: trade.user_id,
        title: selectedStatus === "approved" ? "Trade Approved!" : "Trade Paid!",
        message:
          selectedStatus === "approved"
            ? `Your gift card trade has been approved. ${formatCurrency(creditAmount)} has been credited to your wallet.`
            : `Your gift card trade payout of ${formatCurrency(creditAmount)} has been processed.`,
        category: selectedStatus === "approved" ? "trade_approved" : "wallet_credited",
        is_read: false,
        reference_id: trade.id,
        reference_type: "trade",
      });
    }

    if (selectedStatus === "rejected" && trade.status !== "rejected") {
      await supabase.from("notifications").insert({
        user_id: trade.user_id,
        title: "Trade Rejected",
        message: adminNotes
          ? `Your gift card trade was rejected. Reason: ${adminNotes}`
          : "Your gift card trade was rejected. Please contact support for more information.",
        category: "trade_rejected",
        is_read: false,
        reference_id: trade.id,
        reference_type: "trade",
      });
    }

    setSubmitting(false);
    onUpdated();
    onClose();
  };

  const giftCardImages = trade.trade_images?.filter((img) => img.image_type === "card" || img.image_type === "card") ?? [];
  const receiptImages = trade.trade_images?.filter((img) => img.image_type === "receipt") ?? [];

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 backdrop-blur-sm p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="relative w-full max-w-3xl my-8 rounded-2xl bg-white dark:bg-gray-900 shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-6 py-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Review Trade</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                ID: <span className="font-mono text-xs">{trade.id}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <TradeStatusBadge status={trade.status} />
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Customer
                </h3>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {trade.profiles?.full_name ?? "—"}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {(trade.profiles as { email?: string } | undefined)?.email ?? "—"}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Gift Card Details
                </h3>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {trade.gift_card_brands?.name ?? "—"}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Card Value:{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    ${trade.card_value.toLocaleString()}
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#0F4C81]/20 dark:border-[#0F4C81]/40 bg-[#0F4C81]/5 dark:bg-[#0F4C81]/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0F4C81] dark:text-blue-400">
                    Estimated Payout
                  </p>
                  <p className="text-2xl font-black text-[#0F4C81] dark:text-blue-300 mt-1">
                    {formatCurrency(trade.estimated_payout)}
                  </p>
                </div>
                {trade.actual_payout != null && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#00A86B] dark:text-green-400">
                      Actual Payout
                    </p>
                    <p className="text-2xl font-black text-[#00A86B] dark:text-green-300 mt-1">
                      {formatCurrency(trade.actual_payout)}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Submitted
                  </p>
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mt-1">
                    {new Date(trade.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </div>

            {trade.notes && (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
                  Customer Notes
                </p>
                <p className="text-sm text-amber-800 dark:text-amber-300">{trade.notes}</p>
              </div>
            )}

            {giftCardImages.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Gift Card Images ({giftCardImages.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {giftCardImages.map((img) => (
                    <button
                      key={img.id}
                      onClick={() => setLightboxUrl(img.image_url)}
                      className="group relative aspect-video rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 hover:border-[#0F4C81] dark:hover:border-blue-500 transition-all"
                    >
                      <img
                        src={img.image_url}
                        alt="Gift card"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {receiptImages.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Receipts ({receiptImages.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {receiptImages.map((img) => (
                    <button
                      key={img.id}
                      onClick={() => setLightboxUrl(img.image_url)}
                      className="group relative aspect-video rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 hover:border-[#0F4C81] dark:hover:border-blue-500 transition-all"
                    >
                      <img
                        src={img.image_url}
                        alt="Receipt"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {giftCardImages.length === 0 && receiptImages.length === 0 && (
              <div className="rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 p-6 text-center">
                <p className="text-sm text-gray-400 dark:text-gray-500">No images uploaded</p>
              </div>
            )}

            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-4">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Admin Actions
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                    Update Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as TradeStatus)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                    Actual Payout (NGN)
                  </label>
                  <input
                    type="number"
                    value={actualPayout}
                    onChange={(e) => setActualPayout(e.target.value)}
                    placeholder={String(trade.estimated_payout)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                  Admin Notes
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                  placeholder="Add notes about this trade (optional)..."
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] resize-none"
                />
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 px-4 py-3">
                  <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={onClose}
                  disabled={submitting}
                  className="rounded-xl border border-gray-300 dark:border-gray-600 px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="rounded-xl bg-[#0F4C81] hover:bg-[#0d3f6e] text-white px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting && (
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                  )}
                  {submitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={lightboxUrl}
            alt="Preview"
            className="max-h-[90vh] max-w-full rounded-xl shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
  