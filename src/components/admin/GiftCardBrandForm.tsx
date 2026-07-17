
import { useState, type FormEvent } from "react";
import type { GiftCardBrand, GiftCardBrandFormData } from "../../types";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

interface GiftCardBrandFormProps {
  initial?: GiftCardBrand | null;
  onSubmit: (data: GiftCardBrandFormData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const COUNTRIES = [
  "USA",
  "UK",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Italy",
  "Spain",
  "Netherlands",
  "Other",
];

const CARD_TYPES = [
  { value: "physical", label: "Physical" },
  { value: "digital", label: "Digital" },
  { value: "ecode", label: "E-Code" },
];

export function GiftCardBrandForm({
  initial,
  onSubmit,
  onCancel,
  loading = false,
}: GiftCardBrandFormProps) {
  const [form, setForm] = useState<GiftCardBrandFormData>({
    name: initial?.name ?? "",
    country: initial?.country ?? "USA",
    card_type: (initial?.card_type as GiftCardBrandFormData["card_type"]) ?? "digital",
    logo_url: initial?.logo_url ?? "",
    is_active: initial?.is_active ?? true,
  });
  const [error, setError] = useState<string | null>(null);

  const handleChange = (field: keyof GiftCardBrandFormData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim()) {
      setError("Brand name is required.");
      return;
    }
    try {
      await onSubmit(form);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <Input
        label="Brand Name"
        value={form.name}
        onChange={(e) => handleChange("name", e.target.value)}
        placeholder="e.g. Amazon, iTunes, Steam"
        required
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Country</label>
        <select
          value={form.country}
          onChange={(e) => handleChange("country", e.target.value)}
          className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/40 focus:border-[#0F4C81]"
        >
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Card Type</label>
        <select
          value={form.card_type}
          onChange={(e) =>
            handleChange("card_type", e.target.value as GiftCardBrandFormData["card_type"])
          }
          className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/40 focus:border-[#0F4C81]"
        >
          {CARD_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <Input
        label="Logo URL (optional)"
        value={form.logo_url ?? ""}
        onChange={(e) => handleChange("logo_url", e.target.value)}
        placeholder="https://example.com/logo.png"
        type="url"
      />

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="is_active"
          checked={form.is_active}
          onChange={(e) => handleChange("is_active", e.target.checked)}
          className="w-4 h-4 rounded border-gray-300 text-[#0F4C81] focus:ring-[#0F4C81]/40"
        />
        <label
          htmlFor="is_active"
          className="text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Active (visible to customers)
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} fullWidth>
          Cancel
        </Button>
        <Button type="submit" loading={loading} fullWidth>
          {initial ? "Update Brand" : "Add Brand"}
        </Button>
      </div>
    </form>
  );
}

export default GiftCardBrandForm;
  