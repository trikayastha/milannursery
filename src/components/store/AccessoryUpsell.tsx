"use client";

import Image from "next/image";
import { useCart } from "@/store/cart";
import { formatNPR } from "@/lib/utils";

export type AddonCard = {
  id: string;
  name: string;
  slug: string;
  price: number;
  imageUrl?: string;
  variantId?: string;
  available: number;
};

/**
 * Journey placement:
 * - PDP: "Complete the plant" after primary add
 * - Cart: "You'll likely need" before checkout CTA
 * - Checkout: strongest conversion moment — soil/fertilizer/pots before COD submit
 */
export function AccessoryUpsell({
  addons,
  title = "Add soil, fertilizer & pots",
  subtitle = "Most plant orders need these — tap to add.",
}: {
  addons: AddonCard[];
  title?: string;
  subtitle?: string;
}) {
  const addVariant = useCart((s) => s.addVariant);
  const lines = useCart((s) => s.lines);

  if (!addons.length) return null;

  return (
    <div className="rounded-2xl border border-leaf-200 bg-leaf-50/70 p-4 sm:p-5">
      <h3 className="font-display text-xl text-soil-900">{title}</h3>
      <p className="mt-1 text-sm text-soil-700/70">{subtitle}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {addons.map((a) => {
          if (!a.variantId) return null;
          const inCart = lines.some(
            (l) => l.type === "variant" && l.variantId === a.variantId
          );
          return (
            <div
              key={a.id}
              className="flex gap-3 rounded-xl border border-leaf-100 bg-white p-3"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-leaf-50">
                {a.imageUrl && (
                  <Image
                    src={a.imageUrl}
                    alt={a.name}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-soil-900">
                  {a.name}
                </p>
                <p className="text-sm text-leaf-800">{formatNPR(a.price)}</p>
                <button
                  type="button"
                  disabled={inCart || a.available < 1}
                  className="mt-2 text-xs font-semibold text-leaf-700 underline disabled:no-underline disabled:opacity-50"
                  onClick={() =>
                    addVariant({
                      variantId: a.variantId!,
                      productId: a.id,
                      title: a.name,
                      subtitle: "Accessory",
                      price: a.price,
                      quantity: 1,
                      imageUrl: a.imageUrl,
                      maxAvailable: a.available,
                    })
                  }
                >
                  {inCart ? "In cart" : a.available < 1 ? "Out of stock" : "Add"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
