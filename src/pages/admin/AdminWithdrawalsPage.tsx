
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../../lib/supabase";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { Spinner } from "../../components/ui/Spinner";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import type { Withdrawal, WithdrawalStatus } from "../../types";

const STATUS_CONFIG: Record<
  WithdrawalStatus,
  { label: string; classes: string; dotClass: string }
> = {
  pending: {
    label: "Pending",
    classes:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    dotClass: "bg-yellow-500",
  },
  approved: {
    label: "Approved",
    classes:
      "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    dotClass: "bg-blue-500",
  },
  rejected: {
    label: "Rejected",
    classes: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    dotClass: "bg-red-500",
  },
  paid: {
    label: "Paid",
    classes:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
  },
};

function WithdrawalStatusBadge({ status }: { status: WithdrawalStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${cfg.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
}

interface WithdrawalWithProfile extends Withdrawal {
  profile?: {
    full_name: string | null;
    email: string;
  } | null;
}

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<WithdrawalWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | WithdrawalStatus>("all");
  const [search, setSearch] = useState("");
  const [selectedWithdrawal, setSelectedWithdrawal] =
    useState<WithdrawalWithProfile | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchWithdrawals = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("withdrawals")
      .select(
        `
        *,
        profile:profiles!withdrawals_user_id_fkey (
          full_name,
          email
        )
      `
      )
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      console.error("[AdminWithdrawalsPage] fetch error:", fetchError.message);
    } else {
      setWithdrawals((data as WithdrawalWithProfile[]) ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  const filteredWithdrawals = withdrawals.filter((w) => {
    const matchesStatus = statusFilter === "all" || w.status === statusFilter;
    const term = search.toLowerCase();
    const matchesSearch =
      !search ||
      w.account_name.toLowerCase().includes(term) ||
      w.bank_name.toLowerCase().includes(term) ||
      w.account_number.includes(term) ||
      w.profile?.email?.toLowerCase().includes(term) ||
      w.profile?.full_name?.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const handleAction = async (action: "approve" | "reject" | "paid") => {
    if (!selectedWithdrawal) return;
    setActionLoading(true);

    const statusMap: Record<typeof action, WithdrawalStatus> = {
      approve: "approved",
      reject: "rejected",
      paid: "paid",
    };

    const updates: Partial<Withdrawal> & {
      reviewed_at?: string;
      paid_at?: string;
    } = {
      status: statusMap[action],
      admin_notes: adminNotes || null,
      updated_at: new Date().toISOString(),
    };

    if (action === "approve" || action === "reject") {
      updates.reviewed_at = new Date().toISOString();
    }
    if (action === "paid") {
      updates.paid_at = new Date().toISOString();
    }

    const { error: updateError } = await supabase
      .from("withdrawals")
      .update(updates)
      .eq("id", selectedWithdrawal.id);

    if (updateError) {
      showToast(updateError.message, "error");
      setActionLoading(false);
      return;
    }

    // If rejecting, credit the wallet back
    if (action === "reject") {
      const { data: walletData } = await supabase
        .from("wallets")
        .select("id, balance")
        .eq("user_id", selectedWithdrawal.user_id)
        .maybeSingle();

      if (walletData) {
        const wallet = walletData as { id: string; balance: number };
        const newBalance = wallet.balance + selectedWithdrawal.amount;

        await supabase
          .from("wallets")
          .update({ balance: newBalance, updated_at: new Date().toISOString() })
          .eq("id", wallet.id);

        await supabase.from("wallet_transactions").insert({
          wallet_id: wallet.id,
          user_id: selectedWithdrawal.user_id,
          amount: selectedWithdrawal.amount,
          type: "credit",
          source: "reversal",
          reference_id: selectedWithdrawal.id,
          description: "Withdrawal rejected — funds returned to wallet",
          balance_after: newBalance,
        });
      }
    }

    const actionMessages: Record<typeof action, string> = {
      approve: "Withdrawal approved successfully.",
      reject: "Withdrawal rejected and funds returned to wallet.",
      paid: "Withdrawal marked as paid.",
    };

    showToast(actionMessages[action], "success");
    setActionLoading(false);
    setSelectedWithdrawal(null);
    setAdminNotes("");
    await fetchWithdrawals();
  };

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const totalPending = withdrawals
    .filter((w) => w.status === "pending")
    .reduce((s, w) => s + w.amount, 0);

  const totalPaid = withdrawals
    .filter((w) => w.status === "paid")
    .reduce((s, w) => s + w.amount, 0);

  return (
    <AdminLayout>
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 rounded-xl px-5 py-3 text-sm font-medium text-white shadow-lg transition-all ${
            toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Withdrawals
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Review and process customer withdrawal requests
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            {
              label: "Total Requests",
              value: withdrawals.length,
              color: "text-gray-900 dark:text-white",
              bg: "bg-white dark:bg-gray-800",
            },
            {
              label: "Pending",
              value: withdrawals.filter((w) => w.status === "pending").length,
              color: "text-yellow-700 dark:text-yellow-400",
              bg: "bg-yellow-50 dark:bg-yellow-900/20",
            },
            {
              label: "Pending Amount",
              value: formatCurrency(totalPending),
              color: "text-blue-700 dark:text-blue-400",
              bg: "bg-blue-50 dark:bg-blue-900/20",
              small: true,
            },
            {
              label: "Total Paid Out",
              value: formatCurrency(totalPaid),
              color: "text-emerald-700 dark:text-emerald-400",
              bg: "bg-emerald-50 dark:bg-emerald-900/20",
              small: true,
            },
          ].map((card) => (
            <div
              key={card.label}
              className={`rounded-xl border border-gray-100 p-4 dark:border-gray-700 ${card.bg}`}
            >
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {card.label}
              </p>
              <p
                className={`mt-1.5 font-bold ${card.color} ${
                  card.small ? "text-lg" : "text-2xl"
                }`}
              >
                {card.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search by name, bank, or account..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(["all", "pending", "approved", "rejected", "paid"] as const).map(
              (s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-xl px-3 py-2.5 text-xs font-medium transition-colors ${
                    statusFilter === s
                      ? "bg-[#0F4C81] text-white"
                      : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  }`}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              )
            )}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-900/20">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            <Button variant="outline" size="sm" onClick={fetchWithdrawals} className="mt-3">
              Retry
            </Button>
          </div>
        ) : filteredWithdrawals.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
            <svg
              className="h-12 w-12 text-gray-300 dark:text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
              />
            </svg>
            <p className="mt-3 text-sm font-medium text-gray-500 dark:text-gray-400">
              No withdrawals found
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/50">
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Customer
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Amount
                    </th>
                    <th className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 md:table-cell">
                      Bank Details
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Status
                    </th>
                    <th className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 lg:table-cell">
                      Date
                    </th>
                    <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filteredWithdrawals.map((w) => (
                    <tr
                      key={w.id}
                      className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/30"
                    >
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {w.profile?.full_name ?? "—"}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {w.profile?.email ?? "—"}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-bold text-gray-900 dark:text-white">
                          {formatCurrency(w.amount)}
                        </span>
                      </td>
                      <td className="hidden px-5 py-4 md:table-cell">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {w.bank_name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {w.account_name}
                        </p>
                        <p className="font-mono text-xs text-gray-400 dark:text-gray-500">
                          {w.account_number}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <WithdrawalStatusBadge status={w.status} />
                      </td>
                      <td className="hidden px-5 py-4 text-gray-500 dark:text-gray-400 lg:table-cell">
                        {formatDate(w.created_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedWithdrawal(w);
                            setAdminNotes(w.admin_notes ?? "");
                          }}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#0F4C81] hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedWithdrawal && (
        <Modal
          isOpen={!!selectedWithdrawal}
          onClose={() => {
            setSelectedWithdrawal(null);
            setAdminNotes("");
          }}
          title="Review Withdrawal"
          size="md"
        >
          <div className="space-y-5">
            {/* Status Banner */}
            <div className="flex items-center justify-between rounded-xl bg-gray-50 p-4 dark:bg-gray-700/30">
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Request ID
                </p>
                <p className="mt-0.5 font-mono text-xs text-gray-600 dark:text-gray-300">
                  {selectedWithdrawal.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              <WithdrawalStatusBadge status={selectedWithdrawal.status} />
            </div>

            {/* Customer Info */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Customer
              </p>
              <div className="rounded-xl border border-gray-100 p-3 dark:border-gray-700">
                <p className="font-semibold text-gray-900 dark:text-white">
                  {selectedWithdrawal.profile?.full_name ?? "—"}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedWithdrawal.profile?.email ?? "—"}
                </p>
              </div>
            </div>

            {/* Amount */}
            <div className="rounded-xl bg-[#0F4C81]/5 p-4 dark:bg-[#0F4C81]/10">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Withdrawal Amount
              </p>
              <p className="mt-1 text-3xl font-bold text-[#0F4C81] dark:text-blue-400">
                {formatCurrency(selectedWithdrawal.amount)}
              </p>
            </div>

            {/* Bank Details */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Bank Details
              </p>
              <div className="space-y-2 rounded-xl border border-gray-100 p-3 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Bank Name</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {selectedWithdrawal.bank_name}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Account Name</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {selectedWithdrawal.account_name}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Account Number</span>
                  <span className="font-mono text-sm font-semibold text-gray-900 dark:text-white">
                    {selectedWithdrawal.account_number}
                  </span>
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-700/30">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Submitted</p>
                <p className="mt-0.5 text-xs font-semibold text-gray-900 dark:text-white">
                  {formatDate(selectedWithdrawal.created_at)}
                </p>
              </div>
              {selectedWithdrawal.reviewed_at && (
                <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-700/30">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Reviewed</p>
                  <p className="mt-0.5 text-xs font-semibold text-gray-900 dark:text-white">
                    {formatDate(selectedWithdrawal.reviewed_at)}
                  </p>
                </div>
              )}
              {selectedWithdrawal.paid_at && (
                <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-700/30">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Paid At</p>
                  <p className="mt-0.5 text-xs font-semibold text-gray-900 dark:text-white">
                    {formatDate(selectedWithdrawal.paid_at)}
                  </p>
                </div>
              )}
            </div>

            {/* Admin Notes */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Admin Notes
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                placeholder="Add notes about this withdrawal request..."
                disabled={selectedWithdrawal.status === "paid"}
                className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="border-t border-gray-100 pt-4 dark:border-gray-700">
              {selectedWithdrawal.status === "pending" && (
                <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedWithdrawal(null);
                      setAdminNotes("");
                    }}
                    disabled={actionLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => handleAction("reject")}
                    disabled={actionLoading}
                  >
                    {actionLoading ? (
                      <span className="flex items-center gap-2">
                        <Spinner size="sm" />
                        Rejecting...
                      </span>
                    ) : (
                      "Reject"
                    )}
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => handleAction("approve")}
                    disabled={actionLoading}
                  >
                    {actionLoading ? (
                      <span className="flex items-center gap-2">
                        <Spinner size="sm" />
                        Approving...
                      </span>
                    ) : (
                      "Approve"
                    )}
                  </Button>
                </div>
              )}

              {selectedWithdrawal.status === "approved" && (
                <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedWithdrawal(null);
                      setAdminNotes("");
                    }}
                    disabled={actionLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="success"
                    onClick={() => handleAction("paid")}
                    disabled={actionLoading}
                  >
                    {actionLoading ? (
                      <span className="flex items-center gap-2">
                        <Spinner size="sm" />
                        Processing...
                      </span>
                    ) : (
                      "Mark as Paid"
                    )}
                  </Button>
                </div>
              )}

              {(selectedWithdrawal.status === "rejected" ||
                selectedWithdrawal.status === "paid") && (
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedWithdrawal(null);
                      setAdminNotes("");
                    }}
                  >
                    Close
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
}
  