"use client";

import { useState } from "react";

export function AvailabilityNotifyForm({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "availability",
        name: fd.get("name"),
        phone: fd.get("phone"),
        email: fd.get("email"),
        payload: { productId, productName },
      }),
    });
    if (res.ok) setStatus("ok");
    else {
      setStatus("err");
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong");
    }
  }

  if (status === "ok") {
    return (
      <p className="mt-3 text-sm text-leaf-700">
        Thanks — we’ll notify you when it’s available.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 grid gap-2 sm:grid-cols-3">
      <input name="name" required placeholder="Name" className="input-field" />
      <input name="phone" required placeholder="Phone" className="input-field" />
      <input name="email" type="email" placeholder="Email" className="input-field" />
      <button type="submit" className="btn-secondary sm:col-span-3">
        Notify me
      </button>
      {status === "err" && (
        <p className="text-sm text-red-700 sm:col-span-3">{error}</p>
      )}
    </form>
  );
}
