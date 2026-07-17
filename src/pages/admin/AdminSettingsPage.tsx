
import { useState, useEffect, useCallback } from "react";
import {
  Settings,
  Building2,
  DollarSign,
  Shield,
  Save,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  ToggleLeft,
  ToggleRight,
  Info,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Spinner from "../../components/ui/Spinner";
import { supabase } from "../../lib/supabase";
import type { AppSettings, SettingsFormData } from "../../types";

const DEFAULT_FORM: SettingsFormData = {
  company_name: "De Nick E-Hub",
  company_email: "",
  company_phone: null,
  company_address: null,
  min_withdrawal: 1000,
  max_withdrawal: 500000,
  withdrawal_fee: 0,
  maintenance_mode: false,
};

function SectionHeader({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
  return (
    <div className="flex items-start gap-3 mb-6">
      <div className="w-10 h-10 rounded-xl bg-[#0F4C81]/10 dark:bg-[#0F4C81]/20 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-[#0F4C81]" />
      </div>
      <div>
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [form, setForm] = useState<SettingsFormData>(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchErr } = await supabase
      .from("settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (fetchErr) {
      setError(fetchErr.message);
    } else if (data) {
      const s = data as AppSettings;
      setSettings(s);
      setForm({
        company_name: s.company_name,
        company_email: s.company_email,
        company_phone: s.company_phone,
        company_address: s.company_address,
        min_withdrawal: s.min_withdrawal,
        max_withdrawal: s.max_withdrawal,
        withdrawal_fee: s.withdrawal_fee,
        maintenance_mode: s.maintenance_mode,
      });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!form.company_name.trim()) {
      setError("Company name is required.");
      return;
    }
    if (!form.company_email.trim()) {
      setError("Company email is required.");
      return;
    }
    if (form.min_withdrawal < 0) {
      setError("Minimum withdrawal cannot be negative.");
      return;
    }
    if (form.max_withdrawal < form.min_withdrawal) {
      setError("Maximum withdrawal must be greater than minimum.");
      return;
    }
    if (form.withdrawal_fee < 0 || form.withdrawal_fee > 100) {
      setError("Withdrawal fee must be between 0 and 100.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        company_name: form.company_name.trim(),
        company_email: form.company_email.trim(),
        company_phone: form.company_phone?.trim() || null,
        company_address: form.company_address?.trim() || null,
        min_withdrawal: Number(form.min_withdrawal),
        max_withdrawal: Number(form.max_withdrawal),
        withdrawal_fee: Number(form.withdrawal_fee),
        maintenance_mode: form.maintenance_mode,
        updated_at: new Date().toISOString(),
      };

      if (settings?.id) {
        const { error: updateErr } = await supabase
          .from("settings")
          .update(payload)
          .eq("id", settings.id);

        if (updateErr) throw new Error(updateErr.message);
      } else {
        const { error: insertErr } = await supabase.from("settings").insert(payload);
        if (insertErr) throw new Error(insertErr.message);
      }

      setSuccessMsg("Settings saved successfully.");
      await fetchSettings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMaintenance = () => {
    setForm((f) => ({ ...f, maintenance_mode: !f.maintenance_mode }));
  };

  const setField = (key: keyof SettingsFormData, value: string | number | boolean | null) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSuccessMsg(null);
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Spinner size="lg" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Settings className="w-7 h-7 text-[#0F4C81]" />
              Platform Settings
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage company information and platform configuration
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchSettings}
            className="flex items-center gap-2 self-start sm:self-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}
        {successMsg && (
          <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-700 dark:text-green-400">{successMsg}</p>
          </div>
        )}

        {/* Maintenance Mode Banner */}
        {form.maintenance_mode && (
          <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-orange-700 dark:text-orange-400">
                Maintenance Mode is Active
              </p>
              <p className="text-sm text-orange-600 dark:text-orange-500 mt-0.5">
                The platform is currently in maintenance mode. Customers will see a maintenance page until this is disabled.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Company Information */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <SectionHeader
              icon={Building2}
              title="Company Information"
              description="Basic details about your company displayed to customers"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Company Name"
                value={form.company_name}
                onChange={(e) => setField("company_name", e.target.value)}
                placeholder="De Nick E-Hub"
                required
              />
              <Input
                label="Company Email"
                type="email"
                value={form.company_email}
                onChange={(e) => setField("company_email", e.target.value)}
                placeholder="support@denicke-hub.com"
                required
              />
              <Input
                label="Company Phone"
                type="tel"
                value={form.company_phone ?? ""}
                onChange={(e) => setField("company_phone", e.target.value || null)}
                placeholder="+234 800 000 0000"
              />
              <Input
                label="Company Address"
                value={form.company_address ?? ""}
                onChange={(e) => setField("company_address", e.target.value || null)}
                placeholder="123 Main Street, City, Country"
              />
            </div>
          </div>

          {/* Withdrawal Settings */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <SectionHeader
              icon={DollarSign}
              title="Withdrawal Settings"
              description="Configure withdrawal limits and fees for customer payouts"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Input
                  label="Minimum Withdrawal (₦)"
                  type="number"
                  min={0}
                  value={form.min_withdrawal}
                  onChange={(e) => setField("min_withdrawal", parseFloat(e.target.value) || 0)}
                  placeholder="1000"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                  <Info className="w-3 h-3" />
                  Minimum amount a customer can withdraw
                </p>
              </div>
              <div>
                <Input
                  label="Maximum Withdrawal (₦)"
                  type="number"
                  min={0}
                  value={form.max_withdrawal}
                  onChange={(e) => setField("max_withdrawal", parseFloat(e.target.value) || 0)}
                  placeholder="500000"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                  <Info className="w-3 h-3" />
                  Maximum amount per withdrawal request
                </p>
              </div>
              <div>
                <Input
                  label="Withdrawal Fee (%)"
                  type="number"
                  min={0}
                  max={100}
                  step={0.1}
                  value={form.withdrawal_fee}
                  onChange={(e) => setField("withdrawal_fee", parseFloat(e.target.value) || 0)}
                  placeholder="0"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                  <Info className="w-3 h-3" />
                  Platform fee deducted from withdrawals
                </p>
              </div>
            </div>

            {/* Fee Preview */}
            {form.withdrawal_fee > 0 && (
              <div className="mt-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-700 dark:text-blue-400">
                  <strong>Fee Example:</strong> For a ₦10,000 withdrawal, the customer will receive ₦
                  {(10000 * (1 - form.withdrawal_fee / 100)).toLocaleString()} after a {form.withdrawal_fee}% fee of ₦
                  {(10000 * (form.withdrawal_fee / 100)).toLocaleString()}.
                </p>
              </div>
            )}
          </div>

          {/* Platform Controls */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <SectionHeader
              icon={Shield}
              title="Platform Controls"
              description="Manage platform-wide operational settings"
            />

            <div className="space-y-4">
              {/* Maintenance Mode Toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    form.maintenance_mode
                      ? "bg-orange-100 dark:bg-orange-900/30"
                      : "bg-green-100 dark:bg-green-900/30"
                  }`}>
                    <Shield className={`w-5 h-5 ${
                      form.maintenance_mode
                        ? "text-orange-600 dark:text-orange-400"
                        : "text-green-600 dark:text-green-400"
                    }`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      Maintenance Mode
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                      When enabled, customers will see a maintenance page and cannot access the platform.
                    </p>
                    <span className={`inline-flex items-center mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                      form.maintenance_mode
                        ? "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400"
                        : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                    }`}>
                      {form.maintenance_mode ? "⚠ Maintenance Active" : "✓ Platform Online"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleMaintenance}
                  className="flex-shrink-0 ml-4"
                  aria-label="Toggle maintenance mode"
                >
                  {form.maintenance_mode ? (
                    <ToggleRight className="w-10 h-10 text-orange-500" />
                  ) : (
                    <ToggleLeft className="w-10 h-10 text-gray-400 dark:text-gray-500" />
                  )}
                </button>
              </div>

              {/* Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                    Last Updated
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {settings?.updated_at
                      ? new Date(settings.updated_at).toLocaleString()
                      : "Never saved"}
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                    Settings ID
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                    {settings?.id ? settings.id.slice(0, 8) + "..." : "Not created yet"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex items-center justify-end gap-3 pb-6">
            <Button
              type="button"
              variant="outline"
              onClick={fetchSettings}
              disabled={saving}
            >
              Discard Changes
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={saving}
              className="flex items-center gap-2 min-w-[140px]"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
  