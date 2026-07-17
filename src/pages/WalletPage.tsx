
import { useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { WalletBalance } from "../components/wallet/WalletBalance";
import { TransactionList } from "../components/wallet/TransactionList";
import { WithdrawalForm } from "../components/wallet/WithdrawalForm";
import { Modal } from "../components/ui/Modal";
import { useWallet } from "../hooks/useWallet";
import { useWithdrawals } from "../hooks/useWithdrawals";

type TabId = "transactions" | "overview";

export default function WalletPage() {
  const { wallet, transactions, loading, refetch } = useWallet();
  const { submitWithdrawal, submitting } = useWithdrawals();
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const handleWithdrawalSubmit = async (data: Parameters<typeof submitWithdrawal>[0]) => {
    const result = await submitWithdrawal(data);
    if (!result.error) {
      await refetch();
      setShowWithdrawModal(false);
    }
    return result;
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n);

  const credits = transactions.filter((t) => t.type === "credit");
  const debits = transactions.filter((t) => t.type === "debit");
  const totalCreditsThisMonth = credits
    .filter((t) => new Date(t.created_at).getMonth() === new Date().getMonth())
    .reduce((s, t) => s + t.amount, 0);

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Wallet</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Manage your balance and transactions
            </p>
          </div>
          <button
            onClick={() => setShowWithdrawModal(true)}
            disabled={(wallet?.balance ?? 0) <= 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00A86B] hover:bg-[#008f5a] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Withdraw
          </button>
        </div>

        {/* Wallet Balance Card */}
        <WalletBalance
          wallet={wallet}
          loading={loading}
          onRequestWithdrawal={() => setShowWithdrawModal(true)}
        />

        {/* Stats Row */}
        {!loading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                label: "Total Credits",
                value: fmt(wallet?.total_credited ?? 0),
                icon: "↑",
                color: "text-green-600 dark:text-green-400",
                bg: "bg-green-50 dark:bg-green-900/20",
              },
              {
                label: "Total Withdrawals",
                value: fmt(wallet?.total_debited ?? 0),
                icon: "↓",
                color: "text-red-600 dark:text-red-400",
                bg: "bg-red-50 dark:bg-red-900/20",
              },
              {
                label: "This Month",
                value: fmt(totalCreditsThisMonth),
                icon: "📅",
                color: "text-blue-600 dark:text-blue-400",
                bg: "bg-blue-50 dark:bg-blue-900/20",
              },
              {
                label: "Transactions",
                value: String(transactions.length),
                icon: "📋",
                color: "text-purple-600 dark:text-purple-400",
                bg: "bg-purple-50 dark:bg-purple-900/20",
              },
            ].map((s) => (
              <div
                key={s.label}
                className={`rounded-xl p-4 ${s.bg} border border-transparent`}
              >
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{s.label}</p>
                <p className={`text-lg font-bold mt-1 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex border-b border-gray-100 dark:border-gray-800 px-4">
            {(
              [
                { id: "overview" as TabId, label: "Overview" },
                { id: "transactions" as TabId, label: `Transactions (${transactions.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-4 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-[#0F4C81] text-[#0F4C81] dark:text-blue-400 dark:border-blue-400"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-4">
            {activeTab === "overview" && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Recent Transactions
                </h3>
                <TransactionList
                  transactions={transactions.slice(0, 5)}
                  loading={loading}
                />
                {transactions.length > 5 && (
                  <button
                    onClick={() => setActiveTab("transactions")}
                    className="w-full py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    View all {transactions.length} transactions
                  </button>
                )}
                {!loading && transactions.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-400 dark:text-gray-500 text-sm">
                      No transactions yet. Complete a trade to see activity here.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "transactions" && (
              <div className="space-y-4">
                {/* Filter bar */}
                <div className="flex gap-2 flex-wrap">
                  {(["all", "credit", "debit"] as const).map((f) => {
                    const filtered =
                      f === "all"
                        ? transactions
                        : f === "credit"
                        ? credits
                        : debits;
                    return (
                      <span
                        key={f}
                        className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                      >
                        {f === "all" ? "All" : f === "credit" ? "Credits" : "Debits"} ({filtered.length})
                      </span>
                    );
                  })}
                </div>
                <TransactionList transactions={transactions} loading={loading} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Withdrawal Modal */}
      <Modal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        title="Request Withdrawal"
      >
        <WithdrawalForm
          wallet={wallet}
          onSubmit={handleWithdrawalSubmit}
          onCancel={() => setShowWithdrawModal(false)}
          submitting={submitting}
        />
      </Modal>
    </DashboardLayout>
  );
}
  