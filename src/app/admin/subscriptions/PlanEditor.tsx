"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PlanEditor({
  id,
  name: initialName,
  price: initialPrice,
  published: initialPublished,
}: {
  id: string;
  name: string;
  price: number;
  published: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [price, setPrice] = useState(String(initialPrice));
  const [published, setPublished] = useState(initialPublished);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setLoading(true);
    setSaved(false);
    try {
      await fetch("/api/admin/subscriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name,
          price: Number(price),
          published,
        }),
      });
      setSaved(true);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-[160px] flex-1">
        <label className="label-muted mb-1 block text-xs">Name</label>
        <input
          className="input-field"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="w-28">
        <label className="label-muted mb-1 block text-xs">Price</label>
        <input
          type="number"
          min="0"
          className="input-field"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </div>
      <label className="flex items-center gap-2 pb-2 text-sm">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="rounded border-leaf-300 text-leaf-700"
        />
        Published
      </label>
      <button
        type="button"
        onClick={save}
        disabled={loading}
        className="btn-secondary !py-2 !px-3"
      >
        {loading ? "…" : "Save"}
      </button>
      {saved && <span className="pb-2 text-xs text-leaf-700">Saved</span>}
    </div>
  );
}
