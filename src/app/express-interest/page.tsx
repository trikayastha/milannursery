"use client";

import { useState } from "react";

export default function ExpressInterestPage() {
  const [ok, setOk] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "out_of_valley",
        name: fd.get("name"),
        phone: fd.get("phone"),
        email: fd.get("email"),
        payload: {
          location: fd.get("location"),
          notes: fd.get("notes"),
        },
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
      <h1 className="section-title">Express interest — outside the valley</h1>
      <p className="label-muted mt-3 max-w-2xl">
        We don’t promise automatic out-of-valley shipping yet. Share your details
        and our team will follow up when we can help.
      </p>
      {ok ? (
        <p className="mt-8 rounded-2xl bg-leaf-50 p-6 text-leaf-800">
          Thank you — your interest is with our team.
        </p>
      ) : (
        <form
          onSubmit={onSubmit}
          className="mt-8 max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-soft"
        >
          <input name="name" required placeholder="Name *" className="input-field" />
          <input name="phone" required placeholder="Phone *" className="input-field" />
          <input name="email" type="email" placeholder="Email" className="input-field" />
          <input
            name="location"
            required
            placeholder="City / location *"
            className="input-field"
          />
          <textarea
            name="notes"
            rows={4}
            placeholder="What are you looking for?"
            className="input-field"
          />
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button type="submit" className="btn-primary">
            Submit interest
          </button>
        </form>
      )}
    </div>
  );
}
