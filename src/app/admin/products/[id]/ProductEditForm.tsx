"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  COLOR_SWATCHES,
  sizePresetsForCategory,
  swatchByName,
} from "@/lib/product-options";

type Category = { id: string; name: string; slug: string };

type Variant = {
  id: string;
  sku: string;
  sizeLabel: string;
  colorLabel: string | null;
  colorHex: string | null;
  price: number;
  onHand: number;
  reserved: number;
  published: boolean;
};

type Product = {
  id: string;
  name: string;
  description: string | null;
  categoryId: string;
  published: boolean;
  colorEnabled: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  videoUrl: string | null;
  careLight: string | null;
  careWater: string | null;
  careTemperature: string | null;
};

function ColorSwatchPicker({
  colorEnabled,
  colorLabel,
  colorHex,
  onChange,
}: {
  colorEnabled: boolean;
  colorLabel: string;
  colorHex: string;
  onChange: (label: string, hex: string) => void;
}) {
  const [customMode, setCustomMode] = useState(() => {
    if (!colorLabel) return false;
    return !swatchByName(colorLabel);
  });

  if (!colorEnabled) return null;

  const selectedHex =
    colorHex || swatchByName(colorLabel)?.hex || "#cccccc";

  return (
    <div className="space-y-2">
      <label className="label-muted block">Color</label>
      <div className="flex flex-wrap gap-2">
        {COLOR_SWATCHES.map((swatch) => (
          <button
            key={swatch.name}
            type="button"
            title={swatch.name}
            onClick={() => {
              setCustomMode(false);
              onChange(swatch.name, swatch.hex);
            }}
            className={`h-8 w-8 rounded-full border-2 transition ${
              !customMode &&
              colorLabel.toLowerCase() === swatch.name.toLowerCase()
                ? "border-leaf-700 ring-2 ring-leaf-300"
                : "border-white shadow-sm hover:scale-105"
            }`}
            style={{ backgroundColor: swatch.hex }}
          />
        ))}
        <button
          type="button"
          onClick={() => setCustomMode(true)}
          className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-medium ${
            customMode
              ? "border-leaf-700 ring-2 ring-leaf-300"
              : "border-leaf-200 bg-white"
          }`}
        >
          +
        </button>
      </div>
      {customMode && (
        <div className="grid grid-cols-2 gap-2">
          <input
            placeholder="Custom color name"
            className="input-field"
            value={colorLabel}
            onChange={(e) => onChange(e.target.value, colorHex)}
          />
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={selectedHex}
              onChange={(e) => onChange(colorLabel, e.target.value)}
              className="h-10 w-12 cursor-pointer rounded border border-leaf-200"
            />
            <input
              placeholder="#hex"
              className="input-field"
              value={colorHex}
              onChange={(e) => onChange(colorLabel, e.target.value)}
            />
          </div>
        </div>
      )}
      {!customMode && colorLabel && (
        <p className="text-xs text-soil-700/60">
          {colorLabel} · {selectedHex}
        </p>
      )}
    </div>
  );
}

function SizeSelect({
  categorySlug,
  value,
  onChange,
}: {
  categorySlug: string;
  value: string;
  onChange: (size: string) => void;
}) {
  const presets = sizePresetsForCategory(categorySlug);
  const isPreset = presets.includes(value);
  const [custom, setCustom] = useState(!isPreset && value !== "");

  return (
    <div>
      <label className="label-muted mb-1 block">Size</label>
      {!custom ? (
        <select
          className="input-field"
          value={value}
          onChange={(e) => {
            if (e.target.value === "__custom__") {
              setCustom(true);
              onChange("");
            } else {
              onChange(e.target.value);
            }
          }}
        >
          {presets.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
          <option value="__custom__">Custom size…</option>
        </select>
      ) : (
        <div className="flex gap-2">
          <input
            className="input-field flex-1"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Custom size"
          />
          <button
            type="button"
            className="btn-secondary !px-3 !py-2 text-xs"
            onClick={() => {
              setCustom(false);
              onChange(presets[0] ?? "Default");
            }}
          >
            Presets
          </button>
        </div>
      )}
    </div>
  );
}

function VariantEditor({
  variant,
  categorySlug,
  colorEnabled,
  onSaved,
}: {
  variant: Variant;
  categorySlug: string;
  colorEnabled: boolean;
  onSaved: () => void;
}) {
  const [sizeLabel, setSizeLabel] = useState(variant.sizeLabel);
  const [colorLabel, setColorLabel] = useState(variant.colorLabel ?? "");
  const [colorHex, setColorHex] = useState(variant.colorHex ?? "");
  const [price, setPrice] = useState(String(variant.price));
  const [onHand, setOnHand] = useState(String(variant.onHand));
  const [published, setPublished] = useState(variant.published);
  const [stockReason, setStockReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);
    try {
      const stockChanged = Number(onHand) !== variant.onHand;
      if (stockChanged && !stockReason.trim()) {
        setError("Reason required when changing stock");
        return;
      }

      const res = await fetch(
        `/api/admin/products/variants/${variant.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sizeLabel,
            colorLabel: colorEnabled ? colorLabel || null : null,
            colorHex: colorEnabled ? colorHex || null : null,
            price: Number(price),
            onHand: Number(onHand),
            stockReason: stockReason.trim() || undefined,
            published,
          }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Save failed");
        return;
      }
      setSuccess(true);
      setStockReason("");
      onSaved();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-lg border border-leaf-100 bg-leaf-50/30 p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs text-soil-700">{variant.sku}</p>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="rounded border-leaf-300 text-leaf-700"
          />
          Published
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SizeSelect
          categorySlug={categorySlug}
          value={sizeLabel}
          onChange={setSizeLabel}
        />
        <div>
          <label className="label-muted mb-1 block">Price (NPR)</label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            className="input-field"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-4">
        <ColorSwatchPicker
          colorEnabled={colorEnabled}
          colorLabel={colorLabel}
          colorHex={colorHex}
          onChange={(label, hex) => {
            setColorLabel(label);
            setColorHex(hex);
          }}
        />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-muted mb-1 block">On hand</label>
          <input
            type="number"
            min="0"
            className="input-field"
            value={onHand}
            onChange={(e) => setOnHand(e.target.value)}
          />
          <p className="mt-1 text-xs text-soil-700/50">
            Reserved: {variant.reserved}
          </p>
        </div>
        <div>
          <label className="label-muted mb-1 block">Stock reason (if changed)</label>
          <input
            className="input-field"
            value={stockReason}
            onChange={(e) => setStockReason(e.target.value)}
            placeholder="e.g. Restock, count correction"
          />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={loading} className="btn-secondary !py-2">
          {loading ? "Saving…" : "Save variant"}
        </button>
        {error && <span className="text-sm text-red-600">{error}</span>}
        {success && <span className="text-sm text-leaf-700">Saved</span>}
      </div>
    </form>
  );
}

function AddVariantForm({
  productId,
  categorySlug,
  colorEnabled,
  onAdded,
}: {
  productId: string;
  categorySlug: string;
  colorEnabled: boolean;
  onAdded: () => void;
}) {
  const presets = sizePresetsForCategory(categorySlug);
  const [sizeLabel, setSizeLabel] = useState(presets[0] ?? "Default");
  const [colorLabel, setColorLabel] = useState("");
  const [colorHex, setColorHex] = useState("");
  const [price, setPrice] = useState("");
  const [onHand, setOnHand] = useState("0");
  const [published, setPublished] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}/variants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sizeLabel,
          colorLabel: colorEnabled ? colorLabel || null : null,
          colorHex: colorEnabled ? colorHex || null : null,
          price: Number(price),
          onHand: Number(onHand),
          published,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Add failed");
        return;
      }
      setPrice("");
      setOnHand("0");
      setColorLabel("");
      setColorHex("");
      setOpen(false);
      onAdded();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-secondary mt-4"
      >
        + Add variant
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 rounded-lg border border-dashed border-leaf-300 bg-white p-4"
    >
      <h3 className="font-semibold text-leaf-800">New variant</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <SizeSelect
          categorySlug={categorySlug}
          value={sizeLabel}
          onChange={setSizeLabel}
        />
        <div>
          <label className="label-muted mb-1 block">Price (NPR)</label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            className="input-field"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-4">
        <ColorSwatchPicker
          colorEnabled={colorEnabled}
          colorLabel={colorLabel}
          colorHex={colorHex}
          onChange={(label, hex) => {
            setColorLabel(label);
            setColorHex(hex);
          }}
        />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-muted mb-1 block">Initial stock</label>
          <input
            type="number"
            min="0"
            className="input-field"
            value={onHand}
            onChange={(e) => setOnHand(e.target.value)}
          />
        </div>
        <label className="flex items-end gap-2 pb-2 text-sm">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="rounded border-leaf-300 text-leaf-700"
          />
          Published
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Adding…" : "Add variant"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="btn-secondary"
        >
          Cancel
        </button>
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </form>
  );
}

export function ProductEditForm({
  product: initialProduct,
  variants: initialVariants,
  categories,
  categorySlug: initialCategorySlug,
}: {
  product: Product;
  variants: Variant[];
  categories: Category[];
  categorySlug: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialProduct.name);
  const [description, setDescription] = useState(
    initialProduct.description ?? ""
  );
  const [categoryId, setCategoryId] = useState(initialProduct.categoryId);
  const [published, setPublished] = useState(initialProduct.published);
  const [colorEnabled, setColorEnabled] = useState(initialProduct.colorEnabled);
  const [seoTitle, setSeoTitle] = useState(initialProduct.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialProduct.seoDescription ?? ""
  );
  const [videoUrl, setVideoUrl] = useState(initialProduct.videoUrl ?? "");
  const [careLight, setCareLight] = useState(initialProduct.careLight ?? "");
  const [careWater, setCareWater] = useState(initialProduct.careWater ?? "");
  const [careTemperature, setCareTemperature] = useState(
    initialProduct.careTemperature ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const categorySlug = useMemo(() => {
    const cat = categories.find((c) => c.id === categoryId);
    return cat?.slug ?? initialCategorySlug;
  }, [categories, categoryId, initialCategorySlug]);

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${initialProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          categoryId,
          published,
          colorEnabled,
          seoTitle,
          seoDescription,
          videoUrl,
          careLight,
          careWater,
          careTemperature,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Save failed");
        return;
      }
      setSuccess(true);
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function refreshVariants() {
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSaveProduct} className="max-w-2xl space-y-4">
        <div>
          <label htmlFor="name" className="label-muted mb-1 block">
            Name
          </label>
          <input
            id="name"
            required
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="description" className="label-muted mb-1 block">
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            className="input-field"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="category" className="label-muted mb-1 block">
            Category
          </label>
          <select
            id="category"
            required
            className="input-field"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="rounded border-leaf-300 text-leaf-700"
            />
            Published
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={colorEnabled}
              onChange={(e) => setColorEnabled(e.target.checked)}
              className="rounded border-leaf-300 text-leaf-700"
            />
            Color variants enabled
          </label>
        </div>
        <fieldset className="rounded-lg border border-leaf-100 p-4">
          <legend className="px-1 text-sm font-semibold text-leaf-800">
            Care guide
          </legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-muted mb-1 block">Light</label>
              <input
                className="input-field"
                value={careLight}
                onChange={(e) => setCareLight(e.target.value)}
              />
            </div>
            <div>
              <label className="label-muted mb-1 block">Water</label>
              <input
                className="input-field"
                value={careWater}
                onChange={(e) => setCareWater(e.target.value)}
              />
            </div>
            <div>
              <label className="label-muted mb-1 block">Temperature</label>
              <input
                className="input-field"
                value={careTemperature}
                onChange={(e) => setCareTemperature(e.target.value)}
              />
            </div>
          </div>
        </fieldset>
        <fieldset className="rounded-lg border border-leaf-100 p-4">
          <legend className="px-1 text-sm font-semibold text-leaf-800">
            SEO & media
          </legend>
          <div className="mt-2 space-y-4">
            <div>
              <label className="label-muted mb-1 block">SEO title</label>
              <input
                className="input-field"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="label-muted mb-1 block">SEO description</label>
              <textarea
                rows={2}
                className="input-field"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
              />
            </div>
            <div>
              <label className="label-muted mb-1 block">Video URL</label>
              <input
                className="input-field"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/..."
              />
            </div>
          </div>
        </fieldset>
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="text-sm text-leaf-700">Product saved</p>
        )}
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Saving…" : "Save product"}
        </button>
      </form>

      <section>
        <h2 className="text-lg font-semibold text-leaf-800">
          Variants ({initialVariants.length})
        </h2>
        <div className="mt-4 space-y-4">
          {initialVariants.map((variant) => (
            <VariantEditor
              key={variant.id}
              variant={variant}
              categorySlug={categorySlug}
              colorEnabled={colorEnabled}
              onSaved={refreshVariants}
            />
          ))}
        </div>
        <AddVariantForm
          productId={initialProduct.id}
          categorySlug={categorySlug}
          colorEnabled={colorEnabled}
          onAdded={refreshVariants}
        />
      </section>
    </div>
  );
}
