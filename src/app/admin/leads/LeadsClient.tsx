"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const LEAD_STATUSES = ["new", "contacted", "closed"] as const;

export function LeadStatusButton({
  leadId,
  status,
}: {
  leadId: string;
  status: (typeof LEAD_STATUSES)[number];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function update() {
    setLoading(true);
    try {
      await fetch(`/api/admin/leads/${leadId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={update}
      disabled={loading}
      className="rounded px-2 py-1 text-xs text-leaf-700 hover:bg-leaf-50 disabled:opacity-50"
    >
      {loading ? "…" : status}
    </button>
  );
}

export function LeadTypeFilter({ types }: { types: string[] }) {
  const searchParams = useSearchParams();
  const current = searchParams.get("type") ?? "";

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href="/admin/leads"
        className={`rounded-md px-3 py-1.5 text-sm ${
          !current
            ? "bg-leaf-100 text-leaf-900"
            : "text-soil-700 hover:bg-leaf-50"
        }`}
      >
        All
      </a>
      {types.map((type) => (
        <a
          key={type}
          href={`/admin/leads?type=${encodeURIComponent(type)}`}
          className={`rounded-md px-3 py-1.5 text-sm ${
            current === type
              ? "bg-leaf-100 text-leaf-900"
              : "text-soil-700 hover:bg-leaf-50"
          }`}
        >
          {type.replace(/_/g, " ")}
        </a>
      ))}
    </div>
  );
}
