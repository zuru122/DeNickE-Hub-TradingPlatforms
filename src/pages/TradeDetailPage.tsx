
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";
import DashboardLayout from "../components/layout/DashboardLayout";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import type { Trade, TradeStatus } from "../types";

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const STATUS_CONFIG: Record<TradeStatus, { label: string; color: string; bg: string; icon: string }> = {
  pending: { label: "Pending", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: "⏳" },
  processing: { label: "Processing", color: "text-blue-700", bg: "bg-blue-50 border-blue-200", icon: "🔄" },
  approved: { label: "Approved", color: "text-green-700", bg: "bg-green-50 border-green-200", icon: "✅" },
  rejected: { label: "Rejected", color: "text-red-700", bg: "bg-red-50 border-red-200", icon: "❌" },
  paid: { label: "Paid", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: "💰" },
};

const STATUS_ORDER: TradeStatus[] = ["pending", "processing", "approved", "paid"];

function StatusTimeline({ currentStatus }: { currentStatus: TradeStatus }) {
  const isRejected = currentStatus === "rejected";
  const steps = isRejected
    ? ["pending", "processing", "rejected"]
    : STATUS_ORDER;

  const currentIdx = steps.indexOf(currentStatus);

  return (
    <div className="relative">
      <div className="flex items-start justify-between">
        {steps.map((status, idx) => {
          const cfg = STATUS_CONFIG[status as TradeStatus];
          const isDone = idx <= currentIdx;
          const isCurrent = idx === currentIdx;

          return (
            <div key={status} className="flex flex-col items-center flex-1 relative">
              {/* Connector line */}
              {idx < steps.length - 1 && (
                <div
                  className={`absolute top-4 left-1/2 w-full h-0.5 transition-colors ${
                    idx < currentIdx ? "bg-[#00A86B]" : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              )}

              {/* Circle */}
              <div
                className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm border-2 transition-all ${
                  isDone
                    ? isCurrent
                      ? isRejected && status === "rejected"
                        ? "bg-red-500 border-red-500 text-white"
                        : "bg-[#0F4C81] border-[#0F4C81] text-white"
                      : "bg-[#00A86B] border-[#00A86B] text-white"
                    : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-400"
                }`}
              >
                {isDone ? (
                  isCurrent ? (
                    <span className="text-xs">{cfg.icon}</span>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  )
                ) : (
                  <span className="w-2 h-2 rounded-full bg-gray-300 dark:bg-gray-600" />
                )}
              </div>

              {/* Label */}
              <span
                className={`mt-2 text-xs font-medium text-center ${
                  isCurrent
                    ? isRejected && status === "rejected"
                      ? "text-red-600"
                      : "text-[#0F4C81] dark:text-blue-400"
                    : isDone
                    ? "text-[#00A86B]"
                    : "text-gray-400"
                }`}
              >
                {cfg.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface LightboxProps {
  src: string;
  onClose: () => void;
}

function Lightbox({ src, onClose }: LightboxProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 text-white bg-white/20 rounded-full p-2 hover:bg-white/30"
        onClick={onClose}
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      <img
        src={src}
        alt="Full size"
        className="max-w-full max-h-[90vh] object-contain rounded-lg"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

export default function TradeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [trade, setTrade] = useState<Trade | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchTrade = async () => {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("trades")
        .select(`
          *,
          brand:gift_card_brands(*),
          rate:gift_card_rates(*),
          images:trade_images(*)
        `)
        .eq("id", id)
        .maybeSingle();

      if (fetchError) {
        setError(fetchError.message);
      } else if (!data) {
        setError("Trade not found.");
      } else {
        // Security: customers can only view their own trades
        if (!isAdmin && data.user_id !== user?.id) {
          setError("You do not have permission to view this trade.");
        } else {
          setTrade(data as Trade);
        }
      }

      setLoading(false);
    };

    fetchTrade();
  }, [id, user, isAdmin]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !trade) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Trade Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{error ?? "This trade does not exist."}</p>
          <Button onClick={() => navigate("/trades")}>View All Trades</Button>
        </div>
      </DashboardLayout>
    );
  }

  const statusCfg = STATUS_CONFIG[trade.status];
  const giftCardImages = trade.images?.filter((img) => img.image_type === "gift_card") ?? [];
  const receiptImages = trade.images?.filter((img) => img.image_type === "receipt") ?? [];
  const tradeRef = trade.id.slice(0, 8).toUpperCase();

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Back button */}
        <div className="mb-6">
          <Link
            to="/trades"
            className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-[#0F4C81] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Trade History
          </Link>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Trade #{tradeRef}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Submitted {formatDate(trade.created_at)}
            </p>
          </div>
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold ${statusCfg.bg} ${statusCfg.color} dark:bg-opacity-20`}
          >
            <span>{statusCfg.icon}</span>
            {statusCfg.label}
          </div>
        </div>

        {/* Status Timeline */}
        <Card className="p-6 mb-6">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-6">Trade Progress</h2>
          <StatusTimeline currentStatus={trade.status} />
        </Card>

        {/* Trade Details */}
        <Card className="p-6 mb-6">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Trade Details</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Brand</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5">
                {trade.brand?.name ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Country</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5">{trade.country}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Card Type</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5">{trade.card_type}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Card Value</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5">
                ${trade.card_value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Exchange Rate</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5">
                {trade.rate ? `₦${trade.rate.rate_per_dollar.toLocaleString()}/$` : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Estimated Payout</p>
              <p className="text-sm font-semibold text-[#00A86B] mt-0.5">
                {formatNaira(trade.estimated_payout)}
              </p>
            </div>
          </div>

          {/* Actual payout (shown when approved/paid) */}
          {(trade.status === "approved" || trade.status === "paid") && trade.actual_payout !== null && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Actual Payout</p>
                <p className="text-xl font-bold text-[#00A86B]">{formatNaira(trade.actual_payout)}</p>
              </div>
              {trade.status === "paid" && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Credited to your wallet
                </p>
              )}
            </div>
          )}
        </Card>

        {/* Admin Notes */}
        {trade.admin_notes && (
          <Card className="p-6 mb-6">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              {trade.status === "rejected" ? "Rejection Reason" : "Admin Notes"}
            </h2>
            <div
              className={`rounded-xl p-4 border text-sm ${
                trade.status === "rejected"
                  ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400"
                  : "bg-gray-50 dark:bg-gray-800/60 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              {trade.admin_notes}
            </div>
          </Card>
        )}

        {/* Customer Notes */}
        {trade.customer_notes && (
          <Card className="p-6 mb-6">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Your Notes</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">{trade.customer_notes}</p>
          </Card>
        )}

        {/* Images */}
        {(giftCardImages.length > 0 || receiptImages.length > 0) && (
          <Card className="p-6 mb-6">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Attached Images</h2>

            {giftCardImages.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Gift Card ({giftCardImages.length})
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {giftCardImages.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setLightboxSrc(img.image_url)}
                      className="aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 hover:ring-2 hover:ring-[#0F4C81] transition-all"
                    >
                      <img
                        src={img.image_url}
                        alt="Gift card"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {receiptImages.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Receipt ({receiptImages.length})
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {receiptImages.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setLightboxSrc(img.image_url)}
                      className="aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 hover:ring-2 hover:ring-[#0F4C81] transition-all"
                    >
                      <img
                        src={img.image_url}
                        alt="Receipt"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Metadata */}
        <Card className="p-6">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Trade Info</h2>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Trade ID</span>
              <span className="font-mono text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                {trade.id}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Submitted</span>
              <span className="text-gray-700 dark:text-gray-300">{formatDate(trade.created_at)}</span>
            </div>
            {trade.reviewed_at && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Reviewed</span>
                <span className="text-gray-700 dark:text-gray-300">{formatDate(trade.reviewed_at)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Last Updated</span>
              <span className="text-gray-700 dark:text-gray-300">{formatDate(trade.updated_at)}</span>
            </div>
          </div>
        </Card>

        {/* CTA for pending/rejected */}
        {trade.status === "rejected" && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
              This trade was rejected. You can submit a new trade.
            </p>
            <Button onClick={() => navigate("/trades/submit")}>Submit New Trade</Button>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxSrc && <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />}
    </DashboardLayout>
  );
}
  