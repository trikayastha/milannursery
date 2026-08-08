"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Settings = {
  owner_email: string;
  low_stock_threshold: string;
  youtube_url: string;
  delivery_zone_label: string;
};

export function SettingsForm({ initial }: { initial: Settings }) {
  const router = useRouter();
  const [settings, setSettings] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Save failed");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const fields: { key: keyof Settings; label: string; type?: string }[] = [
    { key: "owner_email", label: "Owner email", type: "email" },
    { key: "low_stock_threshold", label: "Low stock threshold", type: "number" },
    { key: "youtube_url", label: "YouTube URL" },
    { key: "delivery_zone_label", label: "Delivery zone label" },
  ];

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      {fields.map(({ key, label, type }) => (
        <div key={key}>
          <label htmlFor={key} className="label-muted mb-1 block">
            {label}
          </label>
          <input
            id={key}
            type={type ?? "text"}
            className="input-field"
            value={settings[key]}
            onChange={(e) =>
              setSettings((s) => ({ ...s, [key]: e.target.value }))
            }
          />
        </div>
      ))}
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      {saved && <p className="text-sm text-leaf-700">Settings saved</p>}
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
