"use client";

import { useEffect, useRef, useState } from "react";

type GeoResult = {
  label: string;
  shortLabel: string;
  lat: number;
  lon: number;
};

export function AddressAutocomplete({
  name = "deliveryAddress",
  required,
  defaultValue = "",
}: {
  name?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  const [query, setQuery] = useState(defaultValue);
  const [results, setResults] = useState<GeoResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [picked, setPicked] = useState<{ lat?: number; lon?: number }>({});
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (query.trim().length < 3) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <div ref={boxRef} className="relative">
      <label className="text-sm font-medium">Delivery address *</label>
      <textarea
        name={name}
        required={required}
        rows={3}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setPicked({});
        }}
        onFocus={() => results.length && setOpen(true)}
        className="input-field mt-1"
        placeholder="Start typing an area in Kathmandu Valley…"
        autoComplete="off"
      />
      <input type="hidden" name="deliveryLat" value={picked.lat ?? ""} />
      <input type="hidden" name="deliveryLon" value={picked.lon ?? ""} />
      <p className="mt-1 text-xs text-soil-700/60">
        Powered by OpenStreetMap Nominatim — pick a suggestion to pinpoint, or type freely.
        {loading ? " Searching…" : ""}
      </p>
      {open && results.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-leaf-200 bg-white shadow-soft">
          {results.map((r) => (
            <li key={`${r.lat}-${r.lon}-${r.label}`}>
              <button
                type="button"
                className="w-full px-3 py-2.5 text-left text-sm hover:bg-leaf-50"
                onClick={() => {
                  setQuery(r.label);
                  setPicked({ lat: r.lat, lon: r.lon });
                  setOpen(false);
                }}
              >
                <span className="font-medium text-soil-900">
                  {r.shortLabel || r.label.split(",")[0]}
                </span>
                <span className="mt-0.5 block text-xs text-soil-700/65 line-clamp-2">
                  {r.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
