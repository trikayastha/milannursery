"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const STATUSES = ["draft", "scheduled", "live", "ended"] as const;
const PLACEMENTS = ["hero", "promo"] as const;

export type BannerData = {
  id: string;
  name: string;
  headline: string;
  subcopy: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  desktopImageUrl: string;
  mobileImageUrl: string | null;
  placement: string;
  status: string;
  startsAt: string | null;
  endsAt: string | null;
  sortOrder: number;
};

function ImagePreview({ url, label }: { url: string; label: string }) {
  if (!url.trim()) return null;
  return (
    <div>
      <p className="label-muted mb-1">{label}</p>
      <div className="relative h-24 w-full overflow-hidden rounded-md border border-leaf-200 bg-leaf-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt=""
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      </div>
    </div>
  );
}

export function BannerEditor({ banner }: { banner: BannerData }) {
  const router = useRouter();
  const [name, setName] = useState(banner.name);
  const [headline, setHeadline] = useState(banner.headline);
  const [subcopy, setSubcopy] = useState(banner.subcopy ?? "");
  const [ctaLabel, setCtaLabel] = useState(banner.ctaLabel ?? "");
  const [ctaHref, setCtaHref] = useState(banner.ctaHref ?? "");
  const [desktopImageUrl, setDesktopImageUrl] = useState(banner.desktopImageUrl);
  const [mobileImageUrl, setMobileImageUrl] = useState(banner.mobileImageUrl ?? "");
  const [placement, setPlacement] = useState(banner.placement);
  const [status, setStatus] = useState(banner.status);
  const [startsAt, setStartsAt] = useState(banner.startsAt ?? "");
  const [endsAt, setEndsAt] = useState(banner.endsAt ?? "");
  const [sortOrder, setSortOrder] = useState(String(banner.sortOrder));
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/banners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: banner.id,
          name,
          headline,
          subcopy,
          ctaLabel,
          ctaHref,
          desktopImageUrl,
          mobileImageUrl,
          placement,
          status,
          startsAt: startsAt || null,
          endsAt: endsAt || null,
          sortOrder: Number(sortOrder),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Save failed");
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete banner "${name}"?`)) return;
    setDeleting(true);
    try {
      await fetch("/api/admin/banners", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: banner.id }),
      });
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-muted mb-1 block">Internal name</label>
          <input
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="label-muted mb-1 block">Headline</label>
          <input
            className="input-field"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
          />
        </div>
      </div>
      <div>
        <label className="label-muted mb-1 block">Subcopy</label>
        <textarea
          rows={2}
          className="input-field"
          value={subcopy}
          onChange={(e) => setSubcopy(e.target.value)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-muted mb-1 block">CTA label</label>
          <input
            className="input-field"
            value={ctaLabel}
            onChange={(e) => setCtaLabel(e.target.value)}
          />
        </div>
        <div>
          <label className="label-muted mb-1 block">CTA href</label>
          <input
            className="input-field"
            value={ctaHref}
            onChange={(e) => setCtaHref(e.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-muted mb-1 block">Desktop image URL</label>
          <input
            className="input-field"
            value={desktopImageUrl}
            onChange={(e) => setDesktopImageUrl(e.target.value)}
          />
          <ImagePreview url={desktopImageUrl} label="Desktop preview" />
        </div>
        <div>
          <label className="label-muted mb-1 block">Mobile image URL</label>
          <input
            className="input-field"
            value={mobileImageUrl}
            onChange={(e) => setMobileImageUrl(e.target.value)}
          />
          <ImagePreview url={mobileImageUrl} label="Mobile preview" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="label-muted mb-1 block">Placement</label>
          <select
            className="input-field"
            value={placement}
            onChange={(e) => setPlacement(e.target.value)}
          >
            {PLACEMENTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-muted mb-1 block">Status</label>
          <select
            className="input-field"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-muted mb-1 block">Starts at</label>
          <input
            type="datetime-local"
            className="input-field"
            value={startsAt ? startsAt.slice(0, 16) : ""}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </div>
        <div>
          <label className="label-muted mb-1 block">Ends at</label>
          <input
            type="datetime-local"
            className="input-field"
            value={endsAt ? endsAt.slice(0, 16) : ""}
            onChange={(e) => setEndsAt(e.target.value)}
          />
        </div>
      </div>
      <div className="w-32">
        <label className="label-muted mb-1 block">Sort order</label>
        <input
          type="number"
          className="input-field"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? "Saving…" : "Save banner"}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-md border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
        >
          {deleting ? "Deleting…" : "Delete"}
        </button>
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </div>
  );
}

export function BannerCreateForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [subcopy, setSubcopy] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaHref, setCtaHref] = useState("");
  const [desktopImageUrl, setDesktopImageUrl] = useState("");
  const [mobileImageUrl, setMobileImageUrl] = useState("");
  const [placement, setPlacement] = useState("hero");
  const [status, setStatus] = useState("draft");
  const [sortOrder, setSortOrder] = useState("0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          headline,
          subcopy,
          ctaLabel,
          ctaHref,
          desktopImageUrl,
          mobileImageUrl,
          placement,
          status,
          sortOrder: Number(sortOrder),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Create failed");
        return;
      }
      setOpen(false);
      setName("");
      setHeadline("");
      setSubcopy("");
      setDesktopImageUrl("");
      setMobileImageUrl("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-primary">
        Add banner
      </button>
    );
  }

  return (
    <form
      onSubmit={handleCreate}
      className="rounded-lg border border-dashed border-leaf-300 bg-white p-5"
    >
      <h3 className="font-semibold text-leaf-800">New banner</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-muted mb-1 block">Internal name</label>
          <input
            required
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="label-muted mb-1 block">Headline</label>
          <input
            required
            className="input-field"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-4">
        <label className="label-muted mb-1 block">Subcopy</label>
        <textarea
          rows={2}
          className="input-field"
          value={subcopy}
          onChange={(e) => setSubcopy(e.target.value)}
        />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-muted mb-1 block">Desktop image URL</label>
          <input
            required
            className="input-field"
            value={desktopImageUrl}
            onChange={(e) => setDesktopImageUrl(e.target.value)}
          />
          <ImagePreview url={desktopImageUrl} label="Preview" />
        </div>
        <div>
          <label className="label-muted mb-1 block">Mobile image URL</label>
          <input
            className="input-field"
            value={mobileImageUrl}
            onChange={(e) => setMobileImageUrl(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label-muted mb-1 block">Placement</label>
          <select
            className="input-field"
            value={placement}
            onChange={(e) => setPlacement(e.target.value)}
          >
            {PLACEMENTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-muted mb-1 block">Status</label>
          <select
            className="input-field"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-muted mb-1 block">Sort order</label>
          <input
            type="number"
            className="input-field"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Creating…" : "Create banner"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="btn-secondary"
        >
          Cancel
        </button>
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </form>
  );
}
