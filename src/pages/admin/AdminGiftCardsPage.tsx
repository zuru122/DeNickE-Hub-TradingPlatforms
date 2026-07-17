
import { useState } from "react";
import { Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight, CreditCard, Tag } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import { GiftCardBrandForm } from "../../components/admin/GiftCardBrandForm";
import Modal from "../../components/ui/Modal";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import { useGiftCards } from "../../hooks/useGiftCards";
import type { GiftCardBrand } from "../../types";

export default function AdminGiftCardsPage() {
  const { brands, loading, error, toggleBrandStatus, deleteBrand } = useGiftCards();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingBrand, setEditingBrand] = useState<GiftCardBrand | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<GiftCardBrand | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = brands.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggle = async (brand: GiftCardBrand) => {
    setTogglingId(brand.id);
    setActionError(null);
    const { error: err } = await toggleBrandStatus(brand.id, !brand.is_active);
    if (err) setActionError(err);
    setTogglingId(null);
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.id);
    setActionError(null);
    const { error: err } = await deleteBrand(confirmDelete.id);
    if (err) setActionError(err);
    setDeletingId(null);
    setConfirmDelete(null);
  };

  const openCreate = () => {
    setEditingBrand(null);
    setShowForm(true);
  };

  const openEdit = (brand: GiftCardBrand) => {
    setEditingBrand(brand);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingBrand(null);
  };

  const totalRates = (brand: GiftCardBrand) => {
    const b = brand as GiftCardBrand & { gift_card_rates?: unknown[] };
    return Array.isArray(b.gift_card_rates) ? b.gift_card_rates.length : 0;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gift Card Brands</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage gift card brands available on the platform
            </p>
          </div>
          <Button onClick={openCreate} className="flex items-center gap-2 whitespace-nowrap">
            <Plus className="h-4 w-4" />
            Add Brand
          </Button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Brands", value: brands.length, icon: CreditCard, color: "text-[#0F4C81]" },
            { label: "Active", value: brands.filter((b) => b.is_active).length, icon: ToggleRight, color: "text-[#00A86B]" },
            { label: "Inactive", value: brands.filter((b) => !b.is_active).length, icon: ToggleLeft, color: "text-gray-400" },
            {
              label: "Total Rates",
              value: brands.reduce((sum, b) => sum + totalRates(b), 0),
              icon: Tag,
              color: "text-[#F5B041]",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-3"
            >
              <div className={`p-2 rounded-lg bg-gray-50 dark:bg-gray-700 ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands…"
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
          />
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
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <CreditCard className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              {search ? "No brands match your search." : "No gift card brands yet."}
            </p>
            {!search && (
              <Button onClick={openCreate} variant="outline" className="mt-4">
                Add your first brand
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((brand) => (
              <div
                key={brand.id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 flex flex-col gap-4 hover:shadow-md transition-shadow"
              >
                {/* Brand header */}
                <div className="flex items-start gap-3">
                  <div className="h-12 w-12 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {brand.logo_url ? (
                      <img
                        src={brand.logo_url}
                        alt={brand.name}
                        className="h-full w-full object-contain p-1"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <CreditCard className="h-6 w-6 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{brand.name}</h3>
                    {brand.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                        {brand.description}
                      </p>
                    )}
                  </div>
                  <Badge variant={brand.is_active ? "success" : "default"}>
                    {brand.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>

                {/* Rate count */}
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <Tag className="h-4 w-4" />
                  <span>{totalRates(brand)} exchange rate{totalRates(brand) !== 1 ? "s" : ""} configured</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1 border-t border-gray-100 dark:border-gray-700">
                  <button
                    onClick={() => openEdit(brand)}
                    className="flex items-center gap-1.5 text-xs font-medium text-[#0F4C81] hover:text-[#0d3d6b] dark:text-blue-400 dark:hover:text-blue-300 transition-colors px-2 py-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    onClick={() => handleToggle(brand)}
                    disabled={togglingId === brand.id}
                    className={`flex items-center gap-1.5 text-xs font-medium transition-colors px-2 py-1 rounded ${
                      brand.is_active
                        ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                        : "text-[#00A86B] hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20"
                    }`}
                  >
                    {togglingId === brand.id ? (
                      <Spinner size="sm" />
                    ) : brand.is_active ? (
                      <ToggleLeft className="h-3.5 w-3.5" />
                    ) : (
                      <ToggleRight className="h-3.5 w-3.5" />
                    )}
                    {brand.is_active ? "Disable" : "Enable"}
                  </button>

                  <button
                    onClick={() => setConfirmDelete(brand)}
                    className="flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors px-2 py-1 rounded ml-auto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingBrand(null); }}
        title={editingBrand ? "Edit Gift Card Brand" : "Add Gift Card Brand"}
        size="md"
      >
        <GiftCardBrandForm
          onSuccess={handleFormSuccess}
          onCancel={() => { setShowForm(false); setEditingBrand(null); }}
        />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete Gift Card Brand"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-gray-900 dark:text-white">{confirmDelete?.name}</span>?
            This will also remove all associated exchange rates.
          </p>
          <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3">
            <p className="text-xs text-amber-700 dark:text-amber-400">
              ⚠️ This action cannot be undone. Existing trades referencing this brand will not be affected.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="danger"
              onClick={handleDeleteConfirm}
              disabled={!!deletingId}
              className="flex-1"
            >
              {deletingId ? "Deleting…" : "Delete Brand"}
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
  