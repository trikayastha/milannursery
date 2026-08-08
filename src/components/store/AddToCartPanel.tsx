"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/store/cart";
import { formatNPR } from "@/lib/utils";
import { COLOR_SWATCHES, hexForColorLabel } from "@/lib/product-options";

type VariantOpt = {
  id: string;
  sizeLabel: string;
  colorLabel: string | null;
  colorHex?: string | null;
  price: number;
  available: number;
  outOfStock: boolean;
  sku: string;
};

export function AddToCartPanel({
  productId,
  productName,
  imageUrl,
  colorEnabled,
  variants,
  sizePresets = [],
}: {
  productId: string;
  productName: string;
  imageUrl?: string;
  colorEnabled: boolean;
  variants: VariantOpt[];
  sizePresets?: string[];
}) {
  const addVariant = useCart((s) => s.addVariant);
  const sizes = useMemo(() => {
    const fromVariants = [...new Set(variants.map((v) => v.sizeLabel))];
    const merged = [...new Set([...sizePresets, ...fromVariants])].filter(
      (s) => s && s !== "Default"
    );
    return merged.length ? merged : fromVariants;
  }, [variants, sizePresets]);

  const [size, setSize] = useState(sizes[0] || variants[0]?.sizeLabel || "Default");
  const [customSize, setCustomSize] = useState(false);
  const [customSizeValue, setCustomSizeValue] = useState("");

  const colorsForSize = useMemo(() => {
    const activeSize = customSize ? customSizeValue : size;
    return variants
      .filter((v) => v.sizeLabel === activeSize || (!customSize && v.sizeLabel === size))
      .map((v) => ({
        label: v.colorLabel,
        hex: hexForColorLabel(v.colorLabel, v.colorHex),
        id: v.id,
      }))
      .filter((c) => c.label);
  }, [variants, size, customSize, customSizeValue]);

  const [color, setColor] = useState<string | null>(
    (colorsForSize[0]?.label as string) || null
  );

  const selected = useMemo(() => {
    const activeSize = customSize && customSizeValue ? customSizeValue : size;
    return (
      variants.find((v) => {
        const sizeOk = v.sizeLabel === activeSize;
        if (!colorEnabled) return sizeOk;
        if (!color) return sizeOk && !v.colorLabel;
        return sizeOk && v.colorLabel === color;
      }) ||
      variants.find((v) => v.sizeLabel === size) ||
      variants[0]
    );
  }, [variants, size, color, colorEnabled, customSize, customSizeValue]);

  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");

  if (!selected) {
    return <p className="text-sm text-soil-700/70">No variants available.</p>;
  }

  const showColorUi = colorEnabled || colorsForSize.length > 0;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-soil-800">Size</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setCustomSize(false);
                setSize(s);
                const next = variants
                  .filter((v) => v.sizeLabel === s)
                  .map((v) => v.colorLabel)
                  .filter(Boolean) as string[];
                setColor(next[0] || null);
              }}
              className={`rounded-md border px-3 py-2 text-sm ${
                !customSize && size === s
                  ? "border-leaf-700 bg-leaf-700 text-white"
                  : "border-leaf-200 bg-white"
              }`}
            >
              {s}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCustomSize(true)}
            className={`rounded-md border px-3 py-2 text-sm ${
              customSize
                ? "border-leaf-700 bg-leaf-700 text-white"
                : "border-dashed border-leaf-300 bg-white"
            }`}
          >
            Custom…
          </button>
        </div>
        {customSize && (
          <input
            className="input-field mt-2"
            placeholder="e.g. 3 kg or Extra large"
            value={customSizeValue}
            onChange={(e) => setCustomSizeValue(e.target.value)}
          />
        )}
        {customSize && customSizeValue && !selected && (
          <p className="mt-2 text-xs text-amber-700">
            Custom size is for display preference — pick a listed size to purchase, or ask nursery staff to add this SKU.
          </p>
        )}
      </div>

      {showColorUi && (
        <div>
          <p className="text-sm font-medium text-soil-800">Color</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {(colorsForSize.length
              ? colorsForSize
              : COLOR_SWATCHES.slice(0, 8).map((s) => ({
                  label: s.name,
                  hex: s.hex,
                  id: s.hex,
                }))
            ).map((c) => {
              const active = color === c.label;
              return (
                <button
                  key={`${c.label}-${c.hex}`}
                  type="button"
                  title={c.label || undefined}
                  onClick={() => setColor(c.label)}
                  className={`group flex flex-col items-center gap-1.5 ${
                    c.label ? "" : "pointer-events-none opacity-40"
                  }`}
                >
                  <span
                    className={`h-10 w-10 rounded-full border-2 shadow-sm transition ${
                      active
                        ? "border-leaf-800 ring-2 ring-leaf-300"
                        : "border-white ring-1 ring-black/10"
                    }`}
                    style={{ backgroundColor: c.hex || "#ccc" }}
                  />
                  <span className="max-w-[4.5rem] truncate text-[10px] text-soil-700/70">
                    {c.label}
                  </span>
                </button>
              );
            })}
          </div>
          {!colorsForSize.length && colorEnabled && (
            <p className="mt-2 text-xs text-soil-700/60">
              Color options will appear once variants are stocked for this product.
            </p>
          )}
        </div>
      )}

      <p className="font-display text-3xl text-leaf-800">
        {formatNPR(selected.price)}
      </p>
      <p className="text-sm text-soil-700/70">
        {selected.outOfStock
          ? "Out of Stock"
          : `${selected.available} available · ${selected.sku}`}
      </p>

      <div className="flex items-center gap-3">
        <input
          type="number"
          min={1}
          max={Math.max(1, selected.available)}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value) || 1)}
          className="input-field w-24"
          disabled={selected.outOfStock}
        />
        <button
          type="button"
          className="btn-primary flex-1"
          disabled={selected.outOfStock || selected.available < 1}
          onClick={() => {
            addVariant({
              variantId: selected.id,
              productId,
              title: productName,
              subtitle: `${selected.sizeLabel}${
                selected.colorLabel ? ` / ${selected.colorLabel}` : ""
              }`,
              price: selected.price,
              quantity: qty,
              imageUrl,
              maxAvailable: selected.available,
            });
            setMsg("Added to cart");
          }}
        >
          {selected.outOfStock ? "Out of Stock" : "Add to cart"}
        </button>
      </div>
      {msg && <p className="text-sm text-leaf-700">{msg}</p>}
    </div>
  );
}
