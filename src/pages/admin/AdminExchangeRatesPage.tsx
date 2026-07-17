
import { useState, useMemo } from "react";
import { Plus, Search, Edit2, Trash2, TrendingUp, Filter, ChevronDown, ChevronUp } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import Modal from "../../components/ui/Modal";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Spinner from "../../components/ui/Spinner";
import { useExchangeRates } from "../../hooks/useExchangeRates";
import { useGiftCards } from "../../hooks/useGiftCards";
import type { GiftCardRate, GiftCardRateFormData, GiftCardCountry, GiftCardType } from "../../types";

const COUNTRIES: GiftCardCountry[] = ["USA", "UK", "Canada", "Australia", "Germany", "France", "Italy", "Spain", "Other"];
const CARD_TYPES: GiftCardType[] = ["Physical", "E-code"];

const EMPTY_FORM: GiftCardRateFormData = {
  brand_id: "",
  country: "USA",
  card_type: "E-code",
  min_value: 0,
  max_value: 0,
  rate_per_dollar: 0,
  currency: "NGN",
  is_active: true,
};

function RateForm({
  rate,
  onSuccess,
  onCancel,
  brands,
}: {
  rate?: GiftCardRate | null;
  onSuccess: () => void;
  onCancel: () => void;
  brands: { id: string; name: string }[];
}) {
  const { createRate, updateRate } = useExchangeRates();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState<GiftCardRateFormData>(
    rate
      ? {
          brand_id: rate.brand_id,
          country: rate.country,
          card_type: rate.card_type,
          min_value: rate.min_value,
          max_value: rate.max_value,
          rate_per_dollar: rate.rate_per_dollar,
          currency: rate.currency,
          is_active: rate.is_active,
        }
      : { ...EMPTY_FORM }
  );

  const set = (field: keyof GiftCardRateFormData, value: string | number | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.brand_id) { setFormError("Please select a brand."); return; }
    if (formData.min_value < 0 || formData.max_value <= 0) { setFormError("Enter valid value range."); return; }
    if (formData.min_value >= formData.max_value) { setFormError("Min value must be less than max value."); return; }
    if (formData.rate_per_dollar <= 0) { setFormError("Rate per dollar must be greater than 0."); return; }

    setSubmitting(true);
    setFormError(null);

    const result = rate
      ? await updateRate(rate.id, formData)
      : await createRate(formData);

    setSubmitting(false);
    if (result.error) { setFormError(result.error); }
    else { onSuccess(); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Gift Card Brand <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.brand_id}
          onChange={(e) => set("brand_id", e.target.value)}
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
          required
        >
          <option value="">Select a brand…</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Country</label>
          <select
            value={formData.country}
            onChange={(e) => set("country", e.target.value as GiftCardCountry)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
          >
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Card Type</label>
          <select
            value={formData.card_type}
            onChange={(e) => set("card_type", e.target.value as GiftCardType)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
          >
            {CARD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Min Value ($) <span className="text-red-500">*</span>
          </label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={formData.min_value}
            onChange={(e) => set("min_value", parseFloat(e.target.value) || 0)}
            placeholder="e.g. 20"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Max Value ($) <span className="text-red-500">*</span>
          </label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={formData.max_value}
            onChange={(e) => set("max_value", parseFloat(e.target.value) || 0)}
            placeholder="e.g. 99"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Rate per Dollar <span className="text-red-500">*</span>
          </label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={formData.rate_per_dollar}
            onChange={(e) => set("rate_per_dollar", parseFloat(e.target.value) || 0)}
            placeholder="e.g. 1450"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Currency</label>
          <Input
            type="text"
            value={formData.currency}
            onChange={(e) => set("currency", e.target.value.toUpperCase())}
            placeholder="NGN"
            maxLength={5}
          />
        </div>
      </div>

      {/* Payout Preview */}
      {formData.rate_per_dollar > 0 && formData.min_value > 0 && (
        <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-3">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">Rate Preview</p>
          <p className="text-sm text-blue-800 dark:text-blue-300">
            ${formData.min_value}–${formData.max_value} card →{" "}
            <span className="font-bold">
              {formData.currency} {(formData.min_value * formData.rate_per_dollar).toLocaleString()}
              {" "}–{" "}
              {formData.currency} {(formData.max_value * formData.rate_per_dollar).toLocaleString()}
            </span>
          </p>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={formData.is_active}
          onClick={() => set("is_active", !formData.is_active)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F4C81] ${
            formData.is_active ? "bg-[#00A86B]" : "bg-gray-300 dark:bg-gray-600"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
              formData.is_active ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {formData.is_active ? "Active" : "Inactive"}
        </span>
      </div>

      {formError && (
        <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3">
          <p className="text-sm text-red-700 dark:text-red-400">{formError}</p>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={submitting} className="flex-1">
          {submitting ? (rate ? "Saving…" : "Creating…") : (rate ? "Save Changes" : "Create Rate")}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default function AdminExchangeRatesPage() {
  const { rates, loading, error, deleteRate } = useExchangeRates();
  const { brands } = useGiftCards();

  const [search, setSearch] = useState("");
  const [filterBrand, setFilterBrand] = useState("");
  const [filterCountry, setFilterCountry] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingRate, setEditingRate] = useState<GiftCardRate | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<GiftCardRate | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [expandedBrands, setExpandedBrands] = useState<Set<string>>(new Set());

  const brandMap = useMemo(() => {
    const m: Record<string, string> = {};
    brands.forEach((b) => { m[b.id] = b.name; });
    return m;
  }, [brands]);

  const filtered = useMemo(() => {
    return rates.filter((r) => {
      const brandName = brandMap[r.brand_id] ?? "";
      const matchSearch =
        brandName.toLowerCase().includes(search.toLowerCase()) ||
        r.country.toLowerCase().includes(search.toLowerCase());
      const matchBrand = !filterBrand || r.brand_id === filterBrand;
      const matchCountry = !filterCountry || r.country === filterCountry;
      return matchSearch && matchBrand && matchCountry;
    });
  }, [rates, search, filterBrand, filterCountry, brandMap]);

  // Group by brand
  const grouped = useMemo(() => {
    const g: Record<string, GiftCardRate[]> = {};
    filtered.forEach((r) => {
      if (!g[r.brand_id]) g[r.brand_id] = [];
      g[r.brand_id].push(r);
    });
    return g;
  }, [filtered]);

  const toggleExpand = (brandId: string) => {
    setExpandedBrands((prev) => {
      const next = new Set(prev);
      if (next.has(brandId)) next.delete(brandId);
      else next.add(brandId);
      return next;
    });
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.id);
    setActionError(null);
    const { error: err } = await deleteRate(confirmDelete.id);
    if (err) setActionError(err);
    setDeletingId(null);
    setConfirmDelete(null);
  };

  const openCreate = () => { setEditingRate(null); setShowForm(true); };
  const openEdit = (rate: GiftCardRate) => { setEditingRate(rate); setShowForm(true); };
  const handleFormSuccess = () => { setShowForm(false); setEditingRate(null); };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Exchange Rates</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage payout rates for each gift card brand
            </p>
          </div>
          <Button onClick={openCreate} className="flex items-center gap-2 whitespace-nowrap">
            <Plus className="h-4 w-4" />
            Add Rate
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Rates", value: rates.length, color: "text-[#0F4C81]" },
            { label: "Active Rates", value: rates.filter((r) => r.is_active).length, color: "text-[#00A86B]" },
            { label: "Inactive", value: rates.filter((r) => !r.is_active).length, color: "text-gray-400" },
            { label: "Brands Covered", value: new Set(rates.map((r) => r.brand_id)).size, color: "text-[#F5B041]" },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
              <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rates…"
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
              />
            </div>
            <button
              onClick={() => setShowFilters((v) => !v)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Filter className="h-4 w-4" />
              Filters
              {(filterBrand || filterCountry) && (
                <span className="h-2 w-2 rounded-full bg-[#0F4C81]" />
              )}
            </button>
          </div>

          {showFilters && (
            <div className="flex flex-wrap gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="flex-1 min-w-[180px]">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Brand</label>
                <select
                  value={filterBrand}
                  onChange={(e) => setFilterBrand(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                >
                  <option value="">All Brands</option>
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="flex-1 min-w-[180px]">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Country</label>
                <select
                  value={filterCountry}
                  onChange={(e) => setFilterCountry(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                >
                  <option value="">All Countries</option>
                  {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => { setFilterBrand(""); setFilterCountry(""); }}
                  className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 underline"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Error */}
        {(error || actionError) && (
          <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4">
            <p className="text-sm text-red-700 dark:text-red-400">{error ?? actionError}</p>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <TrendingUp className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              {search || filterBrand || filterCountry ? "No rates match your filters." : "No exchange rates yet."}
            </p>
            {!search && !filterBrand && !filterCountry && (
              <Button onClick={openCreate} variant="outline" className="mt-4">
                Add your first rate
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).map(([brandId, brandRates]) => {
              const brandName = brandMap[brandId] ?? "Unknown Brand";
              const brand = brands.find((b) => b.id === brandId);
              const isExpanded = expandedBrands.has(brandId) || Object.keys(grouped).length === 1;

              return (
                <div
                  key={brandId}
                  className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                  {/* Brand header row */}
                  <button
                    onClick={() => toggleExpand(brandId)}
                    className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left"
                  >
                    <div className="h-8 w-8 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {brand?.logo_url ? (
                        <img src={brand.logo_url} alt={brandName} className="h-full w-full object-contain p-0.5" />
                      ) : (
                        <TrendingUp className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white flex-1">{brandName}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 mr-2">
                      {brandRates.length} rate{brandRates.length !== 1 ? "s" : ""}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-gray-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    )}
                  </button>

                  {/* Rates table */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 dark:border-gray-700 overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-50 dark:bg-gray-700/50">
                            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Country</th>
                            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Type</th>
                            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Value Range</th>
                            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Rate</th>
                            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Status</th>
                            <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                          {brandRates.map((rate) => (
                            <tr key={rate.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                              <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{rate.country}</td>
                              <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{rate.card_type}</td>
                              <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                ${rate.min_value.toLocaleString()} – ${rate.max_value.toLocaleString()}
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-semibold text-[#0F4C81] dark:text-blue-400">
                                  {rate.currency} {rate.rate_per_dollar.toLocaleString()}/$
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <Badge variant={rate.is_active ? "success" : "default"}>
                                  {rate.is_active ? "Active" : "Inactive"}
                                </Badge>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => openEdit(rate)}
                                    className="p-1.5 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 text-[#0F4C81] dark:text-blue-400 transition-colors"
                                    title="Edit rate"
                                  >
                                    <Edit2 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setConfirmDelete(rate)}
                                    className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                                    title="Delete rate"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Rate Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingRate(null); }}
        title={editingRate ? "Edit Exchange Rate" : "Add Exchange Rate"}
        size="md"
      >
        <RateForm
          rate={editingRate}
          brands={brands.map((b) => ({ id: b.id, name: b.name }))}
          onSuccess={handleFormSuccess}
          onCancel={() => { setShowForm(false); setEditingRate(null); }}
        />
      </Modal>

      {/* Delete Confirm */}
      <Modal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete Exchange Rate"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to delete this rate?
          </p>
          {confirmDelete && (
            <div className="rounded-lg bg-gray-50 dark:bg-gray-700 p-3 text-sm space-y-1">
              <p><span className="text-gray-500 dark:text-gray-400">Brand:</span>{" "}<span className="font-medium text-gray-900 dark:text-white">{brandMap[confirmDelete.brand_id]}</span></p>
              <p><span className="text-gray-500 dark:text-gray-400">Range:</span>{" "}<span className="font-medium text-gray-900 dark:text-white">${confirmDelete.min_value}–${confirmDelete.max_value}</span></p>
              <p><span className="text-gray-500 dark:text-gray-400">Rate:</span>{" "}<span className="font-medium text-gray-900 dark:text-white">{confirmDelete.currency} {confirmDelete.rate_per_dollar}/$</span></p>
            </div>
          )}
          <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3">
            <p className="text-xs text-amber-700 dark:text-amber-400">
              ⚠️ This action cannot be undone. Existing trades using this rate will not be affected.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
              disabled={!!deletingId}
              className="flex-1"
            >
              {deletingId ? "Deleting…" : "Delete Rate"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(null)}
              disabled={!!deletingId}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
  