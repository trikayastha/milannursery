"use client";

import { useState } from "react";
import { formatNPR } from "@/lib/utils";

export default function SubscriptionsClient({
  plans,
}: {
  plans: {
    id: string;
    name: string;
    description: string | null;
    inclusionsJson: string;
    cadence: string;
    price: number;
  }[];
}) {
  const [ok, setOk] = useState(false);
  const [error, setError] = useState("");
  const [planId, setPlanId] = useState(plans[0]?.id || "");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const plan = plans.find((p) => p.id === planId);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "subscription",
        name: fd.get("name"),
        phone: fd.get("phone"),
        email: fd.get("email"),
        payload: { planId, planName: plan?.name },
      }),
    });
    if (res.ok) setOk(true);
    else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not submit");
    }
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="section-title">Seasonal subscriptions</h1>
      <p className="label-muted mt-3 max-w-2xl">
        Delegate seasonal selection to our experts — multiple editable plans.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {plans.map((p) => {
          let inclusions: string[] = [];
          try {
            inclusions = JSON.parse(p.inclusionsJson) as string[];
          } catch {
            inclusions = [];
          }
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlanId(p.id)}
              className={`rounded-2xl border p-6 text-left shadow-soft ${
                planId === p.id
                  ? "border-leaf-700 bg-leaf-50"
                  : "border-leaf-100 bg-white"
              }`}
            >
              <h2 className="font-display text-2xl">{p.name}</h2>
              <p className="mt-2 text-sm text-soil-700/75">{p.description}</p>
              <ul className="mt-4 space-y-1 text-sm text-soil-700/80">
                {inclusions.map((i) => (
                  <li key={i}>• {i}</li>
                ))}
              </ul>
              <p className="mt-4 font-semibold text-leaf-800">
                {formatNPR(p.price)} · {p.cadence}
              </p>
            </button>
          );
        })}
      </div>

      {ok ? (
        <p className="mt-8 rounded-2xl bg-leaf-50 p-6 text-leaf-800">
          Interest received — we will follow up about your selected plan.
        </p>
      ) : (
        <form
          onSubmit={onSubmit}
          className="mt-8 max-w-xl space-y-3 rounded-2xl bg-white p-6 shadow-soft"
        >
          <h3 className="font-semibold">Express interest</h3>
          <input name="name" required placeholder="Name *" className="input-field" />
          <input name="phone" required placeholder="Phone *" className="input-field" />
          <input name="email" type="email" placeholder="Email" className="input-field" />
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button type="submit" className="btn-primary">
            Submit interest
          </button>
        </form>
      )}
    </div>
  );
}
