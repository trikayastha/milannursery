"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";
import { formatNPR } from "@/lib/utils";
import { AccessoryUpsell, type AddonCard } from "@/components/store/AccessoryUpsell";

export default function CartPage() {
  const { lines, setQuantity, remove, subtotal } = useCart();
  const [addons, setAddons] = useState<AddonCard[]>([]);

  useEffect(() => {
    fetch("/api/accessories")
      .then((r) => r.json())
      .then((d) => setAddons(d.accessories || []))
      .catch(() => setAddons([]));
  }, []);

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="section-title">Cart</h1>
      {lines.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-white p-8 shadow-soft">
          <p className="text-soil-700/80">Your cart is empty.</p>
          <Link href="/shop" className="btn-primary mt-6">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {lines.map((line) => (
              <div
                key={line.key}
                className="flex gap-4 rounded-2xl bg-white p-4 shadow-soft"
              >
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-leaf-50">
                  {line.imageUrl && (
                    <Image
                      src={line.imageUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-soil-900">{line.title}</p>
                      {line.subtitle && (
                        <p className="text-sm text-soil-700/70">{line.subtitle}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="text-sm text-red-700"
                      onClick={() => remove(line.key)}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <input
                      type="number"
                      min={1}
                      max={line.type === "variant" ? line.maxAvailable : 99}
                      value={line.quantity}
                      onChange={(e) =>
                        setQuantity(line.key, Number(e.target.value) || 1)
                      }
                      className="input-field w-20"
                    />
                    <p className="font-semibold text-leaf-800">
                      {formatNPR(line.price * line.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <AccessoryUpsell
              addons={addons}
              title="You'll likely need these"
              subtitle="Soil, fertilizer and pots pair well with plants in your cart."
            />
          </div>
          <aside className="h-fit rounded-2xl bg-white p-6 shadow-soft">
            <p className="text-sm text-soil-700/70">Subtotal</p>
            <p className="mt-1 font-display text-3xl text-leaf-800">
              {formatNPR(subtotal())}
            </p>
            <p className="mt-2 text-xs text-soil-700/60">
              Cash on Delivery at checkout
            </p>
            <Link href="/checkout" className="btn-primary mt-6 w-full">
              Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
