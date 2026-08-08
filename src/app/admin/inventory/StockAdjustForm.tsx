"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function StockAdjustForm({
  variantId,
  sku,
  currentOnHand,
}: {
  variantId: string;
  sku: string;
  currentOnHand: number;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"set" | "delta">("set");
  const [quantity, setQuantity] = useState(String(currentOnHand));
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);
    try {
      const computedDelta =
        mode === "set"
          ? Number(quantity) - currentOnHand
          : Number(delta);

      if (mode === "set" && Number(quantity) === currentOnHand) {
        setError("Quantity unchanged");
        return;
      }

      const res = await fetch("/api/admin/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId,
          delta: computedDelta,
          reason,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Adjust failed");
        return;
      }
      setSuccess(true);
      setDelta("");
      setReason("");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={() => {
            setMode("set");
            setQuantity(String(currentOnHand));
          }}
          className={`rounded px-2 py-1 ${
            mode === "set"
              ? "bg-leaf-100 text-leaf-800"
              : "text-soil-700/60 hover:bg-leaf-50"
          }`}
        >
          Set qty
        </button>
        <button
          type="button"
          onClick={() => setMode("delta")}
          className={`rounded px-2 py-1 ${
            mode === "delta"
              ? "bg-leaf-100 text-leaf-800"
              : "text-soil-700/60 hover:bg-leaf-50"
          }`}
        >
          ± Delta
        </button>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        {mode === "set" ? (
          <div>
            <label className="sr-only">Set quantity for {sku}</label>
            <input
              type="number"
              required
              min="0"
              placeholder="Qty"
              className="input-field !w-24"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <p className="mt-0.5 text-xs text-soil-700/50">
              Current: {currentOnHand}
            </p>
          </div>
        ) : (
          <div>
            <label className="sr-only">Delta for {sku}</label>
            <input
              type="number"
              required
              placeholder="± qty"
              className="input-field !w-24"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
            />
          </div>
        )}
        <div className="min-w-[140px] flex-1">
          <input
            required
            placeholder="Reason"
            className="input-field"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn-secondary !px-3 !py-2"
        >
          {loading ? "…" : "Save"}
        </button>
      </div>
      {error && <span className="text-xs text-red-600">{error}</span>}
      {success && <span className="text-xs text-leaf-700">Updated</span>}
    </form>
  );
}
