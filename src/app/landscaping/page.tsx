"use client";

import { useState } from "react";

export default function LandscapingPage() {
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  async function submit(
    e: React.FormEvent<HTMLFormElement>,
    type: "landscaping_consultation" | "monthly_gardener"
  ) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        name: fd.get("name"),
        phone: fd.get("phone"),
        email: fd.get("email"),
        payload: {
          projectType: fd.get("projectType"),
          notes: fd.get("notes"),
        },
      }),
    });
    if (res.ok) setOk(type);
    else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not submit");
    }
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="section-title">Landscaping</h1>
      <p className="label-muted mt-3 max-w-2xl">
        A dedicated service area — separate from shopping, same calm Milan care.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <form
          onSubmit={(e) => submit(e, "landscaping_consultation")}
          className="space-y-3 rounded-2xl bg-white p-6 shadow-soft"
        >
          <h2 className="font-display text-2xl">Book a consultation</h2>
          {ok === "landscaping_consultation" ? (
            <p className="text-leaf-700">Received — we’ll be in touch.</p>
          ) : (
            <>
              <input name="name" required placeholder="Name *" className="input-field" />
              <input name="phone" required placeholder="Phone *" className="input-field" />
              <input name="email" type="email" placeholder="Email" className="input-field" />
              <select name="projectType" required className="input-field">
                <option value="new">New project</option>
                <option value="existing">Existing project</option>
              </select>
              <textarea name="notes" rows={4} placeholder="Tell us about the space" className="input-field" />
              <button type="submit" className="btn-primary">
                Submit consultation
              </button>
            </>
          )}
        </form>

        <form
          onSubmit={(e) => submit(e, "monthly_gardener")}
          className="space-y-3 rounded-2xl bg-leaf-950 p-6 text-white shadow-soft"
        >
          <h2 className="font-display text-2xl">Monthly gardener</h2>
          {ok === "monthly_gardener" ? (
            <p className="text-leaf-100">Received — we’ll be in touch.</p>
          ) : (
            <>
              <input name="name" required placeholder="Name *" className="input-field text-soil-900" />
              <input name="phone" required placeholder="Phone *" className="input-field text-soil-900" />
              <input name="email" type="email" placeholder="Email" className="input-field text-soil-900" />
              <input type="hidden" name="projectType" value="monthly_gardener" />
              <textarea name="notes" rows={4} placeholder="Preferred schedule / notes" className="input-field text-soil-900" />
              <button type="submit" className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/20">
                Enquire
              </button>
            </>
          )}
        </form>
      </div>
      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
    </div>
  );
}
