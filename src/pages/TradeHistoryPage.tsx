
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";
import DashboardLayout from "../components/layout/DashboardLayout";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Spinner from "../components/ui/Spinner";
import type { Trade, TradeStatus } from "../types";

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const STATUS_BADGE: Record<TradeStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  processing: { label: "Processing", className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  approved: { label: "Approved", className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  paid: { label: "Paid", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
};

const ALL_STATUSES: TradeStatus[] = ["pending", "processing", "approved", "rejected", "paid"];

const ITEMS_PER_PAGE = 10;

interface TradeRowProps {
  trade: Trade;
}

function TradeRow({ trade }: TradeRowProps) {
  const badge = STATUS_BADGE[trade.status];
  const tradeRef = trade.id.slice(0, 8).toUpperCase();

  return (
    <Link
      to={`/trades/${trade.id}`}
      className="block hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors rounded-xl"
    >
      <div className="flex items-center gap-4 px-4 py-4">
        {/* Brand icon placeholder */}
        <div className="w-10 h-10 rounded-xl bg-[#0F4C81]/10 dark:bg-[#0F4C81]/20 flex items-center justify-center shrink-0">
          <span className="text-[#0F4C81] font-bold text-xs">
            {(trade.brand?.name ?? "?").slice(0, 2).toUpperCase()}
          </span>
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {trade.brand?.name ?? "Unknown Brand"}
            </p>
            <span className="text-xs text-gray-400">·</span>
            <p className="text-xs text-gray-500 dark:text-gray-400">{trade.country}</p>
            <span className="text-xs text-gray-400">·</span>
            <p className="text-xs text-gray-500 dark:text-gray-400">{trade.card_type}</p>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-gray-400 font-mono">#{tradeRef}</p>
            <span className="text-xs text-gray-300 dark:text-gray-600">·</span>
            <p className="text-xs text-gray-400">{formatDate(trade.created_at)}</p>
          </div>
        </div>

        {/* Value + Payout */}
        <div className="text-right shrink-0 hidden sm:block">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            ${trade.card_value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-[#00A86B] font-medium">
            {trade.actual_payout !== null
              ? formatNaira(trade.actual_payout)
              : formatNaira(trade.estimated_payout)}
          </p>
        </div>

        {/* Status badge */}
        <div className="shrink-0">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${badge.className}`}>
            {badge.label}
          </span>
        </div>

        {/* Arrow */}
        <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}

export default function TradeHistoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TradeStatus | "all">("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    paid: 0,
    totalEarned: 0,
  });

  const fetchTrades = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    let query = supabase
      .from("trades")
      .select(
        `
        *,
        brand:gift_card_brands(id, name, logo_url),
        rate:gift_card_rates(id, rate_per_dollar),
        images:trade_images(id, image_url, image_type)
      `,
        { count: "exact" }
      )
      .eq("user_id", user.id);

    if (statusFilter !== "all") {
      query = query.eq("status", statusFilter);
    }

    if (sortOrder === "newest") {
      query = query.order("created_at", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: true });
    }

    // Pagination
    const from = (currentPage - 1) * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;
    query = query.range(from, to);

    const { data, error: fetchError, count } = await query;

    if (fetchError) {
      setError(fetchError.message);
      console.error("[TradeHistory] fetch error:", fetchError.message);
    } else {
      let results = (data as Trade[]) ?? [];

      // Client-side search by brand name
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        results = results.filter(
          (t) =>
            t.brand?.name?.toLowerCase().includes(q) ||
            t.id.toLowerCase().includes(q) ||
            t.country.toLowerCase().includes(q)
        );
      }

      setTrades(results);
      setTotalCount(count ?? 0);
    }

    setLoading(false);
  }, [user, statusFilter, sortOrder, currentPage, searchQuery]);

  // Fetch stats separately (no pagination)
  const fetchStats = useCallback(async () => {
    if (!user) return;

    const { data } = await supabase
      .from("trades")
      .select("status, actual_payout, estimated_payout")
      .eq("user_id", user.id);

    if (data) {
      const arr = data as { status: TradeStatus; actual_payout: number | null; estimated_payout: number }[];
      setStats({
        total: arr.length,
        pending: arr.filter((t) => t.status === "pending").length,
        approved: arr.filter((t) => t.status === "approved").length,
        paid: arr.filter((t) => t.status === "paid").length,
        totalEarned: arr
          .filter((t) => t.status === "paid")
          .reduce((sum, t) => sum + (t.actual_payout ?? t.estimated_payout), 0),
      });
    }
  }, [user]);

  useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, sortOrder, searchQuery]);

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Trade History</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Track all your gift card submissions and their status.
            </p>
          </div>
          <Button onClick={() => navigate("/trades/submit")} className="shrink-0">
            <svg className="mr-2 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Trade
          </Button>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Trades", value: stats.total, color: "text-gray-900 dark:text-white" },
            { label: "Pending", value: stats.pending, color: "text-amber-600" },
            { label: "Approved", value: stats.approved, color: "text-green-600" },
            { label: "Total Earned", value: formatNaira(stats.totalEarned), color: "text-[#00A86B]" },
          ].map((stat) => (
            <Card key={stat.label} className="p-4 text-center">
              <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{stat.label}</p>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="flex-1 relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <Input
                type="text"
                placeholder="Search by brand, country, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Status filter */}
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TradeStatus | "all")}
              className="sm:w-40"
            >
              <option value="all">All Statuses</option>
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_BADGE[s].label}
                </option>
              ))}
            </Select>

            {/* Sort */}
            <Select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
              className="sm:w-36"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </Select>
          </div>
        </Card>

        {/* Trade List */}
        <Card className="overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="text-red-500 text-sm">{error}</p>
              <button
                onClick={fetchTrades}
                className="mt-3 text-sm text-[#0F4C81] hover:underline"
              >
                Try again
              </button>
            </div>
          ) : trades.length === 0 ? (
            <div className="py-16 text-center px-4">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">No trades found</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {statusFilter !== "all" || searchQuery
                  ? "Try adjusting your filters."
                  : "You haven't submitted any gift cards yet."}
              </p>
              {statusFilter === "all" && !searchQuery && (
                <Button onClick={() => navigate("/trades/submit")}>Submit Your First Trade</Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {trades.map((trade) => (
                <TradeRow key={trade.id} trade={trade} />
              ))}
            </div>
          )}
        </Card>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let page: number;
                if (totalPages <= 5) {
                  page = i + 1;
                } else if (currentPage <= 3) {
                  page = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  page = totalPages - 4 + i;
                } else {
                  page = currentPage - 2 + i;
                }

                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === page
                        ? "bg-[#0F4C81] text-white"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
  