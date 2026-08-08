"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/store/cart";
import { formatNPR } from "@/lib/utils";
import { AddressAutocomplete } from "@/components/store/AddressAutocomplete";
import { AccessoryUpsell, type AddonCard } from "@/components/store/AccessoryUpsell";

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, subtotal, clear } = useCart();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [addons, setAddons] = useState<AddonCard[]>([]);

  useEffect(() => {
    fetch("/api/accessories")
      .then((r) => r.json())
      .then((d) => setAddons(d.accessories || []))
      .catch(() => setAddons([]));
  }, []);

  if (lines.length === 0) {
    return (
      <div className="container-page py-14">
        <h1 className="section-title">Checkout</h1>
        <p className="mt-4 text-soil-700/70">Your cart is empty.</p>
        <Link href="/shop" className="btn-primary mt-6">
          Shop plants
        </Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const marketingConsent = fd.get("marketingConsent") === "on";
    const body = {
      customerName: String(fd.get("customerName") || ""),
      customerPhone: String(fd.get("customerPhone") || ""),
      customerEmail: String(fd.get("customerEmail") || "") || undefined,
      marketingEmail: String(fd.get("marketingEmail") || "") || undefined,
      marketingConsent,
      deliveryAddress: String(fd.get("deliveryAddress") || ""),
      deliveryNotes: String(fd.get("deliveryNotes") || "") || undefined,
      couponCode: coupon || undefined,
      idempotencyKey: crypto.randomUUID(),
      lines: lines.map((l) =>
        l.type === "variant"
          ? {
              type: "variant" as const,
              variantId: l.variantId,
              quantity: l.quantity,
            }
          : { type: "combo" as const, comboId: l.comboId, quantity: l.quantity }
      ),
    };

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Checkout failed");
      return;
    }
    clear();
    router.push(`/order/${data.orderNumber}`);
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="section-title">Checkout</h1>
      <p className="label-muted mt-2">
        Guest checkout · Cash on Delivery · {formatNPR(subtotal())}
      </p>

      <div className="mt-8">
        <AccessoryUpsell
          addons={addons}
          title="Complete your order"
          subtitle="Soil, fertilizer, pots and accessories — add before you place the COD order."
        />
      </div>

      <form
        onSubmit={onSubmit}
        className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]"
      >
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-soft">
          <div>
            <label className="text-sm font-medium">Full name *</label>
            <input name="customerName" required className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Phone *</label>
            <input name="customerPhone" required className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">
              Email for order updates (recommended)
            </label>
            <input
              name="customerEmail"
              type="email"
              className="input-field mt-1"
            />
          </div>
          <AddressAutocomplete name="deliveryAddress" required />
          <div>
            <label className="text-sm font-medium">Delivery notes</label>
            <input name="deliveryNotes" className="input-field mt-1" />
          </div>
          <div className="rounded-xl border border-leaf-100 bg-leaf-50/60 p-4">
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" name="marketingConsent" className="mt-1" />
              <span>
                Optional: email me plant tips and offers. Unchecked by default.
              </span>
            </label>
            <input
              name="marketingEmail"
              type="email"
              placeholder="Marketing email (if different)"
              className="input-field mt-3"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Coupon code</label>
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              className="input-field mt-1"
              placeholder="WELCOME10"
            />
          </div>
          <p className="text-sm font-medium text-leaf-800">
            Payment: Cash on Delivery
          </p>
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "Placing order…" : "Place COD order"}
          </button>
        </div>

        <aside className="h-fit rounded-2xl bg-white p-6 shadow-soft">
          <p className="font-semibold">Order summary</p>
          <ul className="mt-4 space-y-3 text-sm">
            {lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-3">
                <span>
                  {l.title} × {l.quantity}
                </span>
                <span>{formatNPR(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-leaf-100 pt-4 font-semibold">
            Subtotal {formatNPR(subtotal())}
          </div>
        </aside>
      </form>
    </div>
  );
}
