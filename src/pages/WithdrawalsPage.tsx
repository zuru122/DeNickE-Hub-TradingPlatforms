
import { useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { WithdrawalHistory } from "../components/wallet/WithdrawalHistory";
import { WithdrawalForm } from "../components/wallet/WithdrawalForm";
import { Modal } from "../components/ui/Modal";
import { useWithdrawals } from "../hooks/useWithdrawals";
import { useWallet } from "../hooks/useWallet";
import type { WithdrawalStatus } from "../types";

const STATUS_TABS: { id: WithdrawalStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "paid", label: "Paid" },
  { id: "rejected", label: "Rejected" },
];

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  approved: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  paid: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

export default function WithdrawalsPage() {
  const { withdrawals, loading, submitting, refetch, submitWithdrawal } = useWithdrawals();
  const { wallet, refetch: refetchWallet } = useWallet();
  const [activeFilter, setActiveFilter] = useState<WithdrawalStatus | "all">("all");
  const [showModal, setShowModal] = useState(false);

  const filtered =
    activeFilter === "all"
      ? withdrawals
      : withdrawals.filter((w) => w.status === activeFilter);

  const pendingCount = withdrawals.filter((w) => w.status === "pending").length;
  const totalPaid = withdrawals
    .filter((w) => w.status === "paid")
    .reduce((s, w) => s + w.amount, 0);
  const totalPending = withdrawals
    .filter((w) => w.status === "pending")
    .reduce((s, w) => s + w.amount, 0);

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n);

  const handleSubmit = async (data: Parameters<typeof submitWithdrawal>[0]) => {
    const result = await submitWithdrawal(data);
    if (!result.error) {
      await Promise.all([refetch(), refetchWallet()]);
      setShowModal(false);
    }
    return result;
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Withdrawals</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Request and track your withdrawals
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            disabled={(wallet?.balance ?? 0) <= 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0d3f6e] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Request
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              label: "Available Balance",
              value: fmt(wallet?.balance ?? 0),
              color: "text-[#0F4C81] dark:text-blue-400",
              bg: "bg-blue-50 dark:bg-blue-900/20",
            },
            {
              label: "Pending Requests",
              value: String(pendingCount),
              color: "text-yellow-600 dark:text-yellow-400",
              bg: "bg-yellow-50 dark:bg-yellow-900/20",
            },
            {
              label: "Pending Amount",
              value: fmt(totalPending),
              color: "text-orange-600 dark:text-orange-400",
              bg: "bg-orange-50 dark:bg-orange-900/20",
            },
            {
              label: "Total Paid Out",
              value: fmt(totalPaid),
              color: "text-green-600 dark:text-green-400",
              bg: "bg-green-50 dark:bg-green-900/20",
            },
          ].map((s) => (
            <div key={s.label} className={`rounded-xl p-4 ${s.bg}`}>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{s.label}</p>
              <p className={`text-lg font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Info Banner */}
        <div className="rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-4 flex gap-3">
          <svg className="w-5 h-5 text-blue-500 dark:text-blue-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
              How withdrawals work
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
              Submit a withdrawal request with your bank details. Our team reviews and processes
              requests within 1–3 business days. You will be notified once your payment is processed.
            </p>
          </div>
        </div>

        {/* Withdrawal History Table */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          {/* Filter Tabs */}
          <div className="flex gap-1 p-4 border-b border-gray-100 dark:border-gray-800 overflow-x-auto">
            {STATUS_TABS.map((tab) => {
              const count =
                tab.id === "all"
                  ? withdrawals.length
                  : withdrawals.filter((w) => w.status === tab.id).length;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeFilter === tab.id
                      ? "bg-[#0F4C81] text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span
                      className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold ${
                        activeFilter === tab.id
                          ? "bg-white/20 text-white"
                          : tab.id !== "all"
                          ? STATUS_STYLES[tab.id]
                          : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-4">
            <WithdrawalHistory withdrawals={filtered} loading={loading} />
          </div>
        </div>
      </div>

      {/* New Withdrawal Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="New Withdrawal Request"
      >
        <WithdrawalForm
          wallet={wallet}
          onSubmit={handleSubmit}
          onCancel={() => setShowModal(false)}
          submitting={submitting}
        />
      </Modal>
    </DashboardLayout>
  );
}
  