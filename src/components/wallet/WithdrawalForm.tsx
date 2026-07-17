
import { useState } from "react";
import type { WithdrawalFormData, Wallet } from "../../types";

interface WithdrawalFormProps {
  wallet: Wallet | null;
  onSubmit: (data: WithdrawalFormData) => Promise<{ error: string | null }>;
  onCancel?: () => void;
  submitting?: boolean;
}

const NIGERIAN_BANKS = [
  "Access Bank",
  "Citibank Nigeria",
  "Ecobank Nigeria",
  "Fidelity Bank",
  "First Bank of Nigeria",
  "First City Monument Bank (FCMB)",
  "Guaranty Trust Bank (GTBank)",
  "Heritage Bank",
  "Keystone Bank",
  "Kuda Bank",
  "Opay",
  "Palmpay",
  "Polaris Bank",
  "Providus Bank",
  "Stanbic IBTC Bank",
  "Standard Chartered Bank",
  "Sterling Bank",
  "SunTrust Bank",
  "Union Bank of Nigeria",
  "United Bank for Africa (UBA)",
  "Unity Bank",
  "Wema Bank",
  "Zenith Bank",
];

export function WithdrawalForm({ wallet, onSubmit, onCancel, submitting }: WithdrawalFormProps) {
  const [form, setForm] = useState<WithdrawalFormData>({
    amount: 0,
    bank_name: "",
    account_name: "",
    account_number: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof WithdrawalFormData, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const balance = wallet?.balance ?? 0;

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof WithdrawalFormData, string>> = {};

    if (!form.amount || form.amount <= 0) {
      newErrors.amount = "Enter a valid amount";
    } else if (form.amount > balance) {
      newErrors.amount = "Amount exceeds available balance";
    } else if (form.amount < 1000) {
      newErrors.amount = "Minimum withdrawal is ₦1,000";
    }

    if (!form.bank_name.trim()) {
      newErrors.bank_name = "Select a bank";
    }

    if (!form.account_name.trim()) {
      newErrors.account_name = "Enter account name";
    }

    if (!form.account_number.trim()) {
      newErrors.account_number = "Enter account number";
    } else if (!/^\d{10}$/.test(form.account_number.trim())) {
      newErrors.account_number = "Account number must be 10 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    const { error } = await onSubmit(form);
    if (error) {
      setSubmitError(error);
    } else {
      setSuccess(true);
      setForm({ amount: 0, bank_name: "", account_name: "", account_number: "" });
    }
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(n);

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Withdrawal Requested!</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          Your withdrawal request has been submitted and is pending review.
        </p>
        <button
          onClick={() => { setSuccess(false); onCancel?.(); }}
          className="mt-6 px-6 py-2.5 rounded-xl bg-[#0F4C81] text-white text-sm font-semibold hover:bg-[#0d3f6e] transition-colors"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Balance info */}
      <div className="rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-4">
        <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Available Balance</p>
        <p className="text-2xl font-bold text-[#0F4C81] dark:text-blue-300 mt-0.5">{fmt(balance)}</p>
      </div>

      {submitError && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400">
          {submitError}
        </div>
      )}

      {/* Amount */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Amount (₦)
        </label>
        <input
          type="number"
          min={1000}
          max={balance}
          step={100}
          value={form.amount || ""}
          onChange={(e) => setForm((f) => ({ ...f, amount: parseFloat(e.target.value) || 0 }))}
          placeholder="Enter amount"
          className={`w-full rounded-xl border px-4 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] transition-colors ${
            errors.amount
              ? "border-red-400 dark:border-red-500"
              : "border-gray-200 dark:border-gray-700"
          }`}
        />
        {errors.amount && (
          <p className="text-xs text-red-500 mt-1">{errors.amount}</p>
        )}
      </div>

      {/* Bank */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Bank Name
        </label>
        <select
          value={form.bank_name}
          onChange={(e) => setForm((f) => ({ ...f, bank_name: e.target.value }))}
          className={`w-full rounded-xl border px-4 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] transition-colors ${
            errors.bank_name
              ? "border-red-400 dark:border-red-500"
              : "border-gray-200 dark:border-gray-700"
          }`}
        >
          <option value="">Select bank</option>
          {NIGERIAN_BANKS.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        {errors.bank_name && (
          <p className="text-xs text-red-500 mt-1">{errors.bank_name}</p>
        )}
      </div>

      {/* Account Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Account Name
        </label>
        <input
          type="text"
          value={form.account_name}
          onChange={(e) => setForm((f) => ({ ...f, account_name: e.target.value }))}
          placeholder="e.g. John Doe"
          className={`w-full rounded-xl border px-4 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] transition-colors ${
            errors.account_name
              ? "border-red-400 dark:border-red-500"
              : "border-gray-200 dark:border-gray-700"
          }`}
        />
        {errors.account_name && (
          <p className="text-xs text-red-500 mt-1">{errors.account_name}</p>
        )}
      </div>

      {/* Account Number */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Account Number
        </label>
        <input
          type="text"
          value={form.account_number}
          onChange={(e) => setForm((f) => ({ ...f, account_number: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
          placeholder="10-digit account number"
          maxLength={10}
          className={`w-full rounded-xl border px-4 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] transition-colors ${
            errors.account_number
              ? "border-red-400 dark:border-red-500"
              : "border-gray-200 dark:border-gray-700"
          }`}
        />
        {errors.account_number && (
          <p className="text-xs text-red-500 mt-1">{errors.account_number}</p>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting || balance <= 0}
          className="flex-1 rounded-xl bg-[#0F4C81] hover:bg-[#0d3f6e] disabled:opacity-60 disabled:cursor-not-allowed py-3 text-sm font-semibold text-white transition-colors"
        >
          {submitting ? "Submitting…" : "Submit Request"}
        </button>
      </div>
    </form>
  );
}
  