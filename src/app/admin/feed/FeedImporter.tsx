"use client";

import { useState } from "react";
import Papa from "papaparse";
import {
  PRODUCT_FEED_TEMPLATE_HEADERS,
  type FeedRow,
} from "@/lib/product-feed";

type FeedResult = {
  created: number;
  updated: number;
  failed: number;
  errors: { row: number; sku?: string; message: string }[];
};

export function FeedImporter() {
  const [csvText, setCsvText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FeedResult | null>(null);
  const [error, setError] = useState("");
  const [dryRunDone, setDryRunDone] = useState(false);

  function parseRows(text: string): FeedRow[] {
    const parsed = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase(),
    });
    if (parsed.errors.length) {
      throw new Error(parsed.errors[0]?.message ?? "CSV parse error");
    }
    return parsed.data as FeedRow[];
  }

  async function runImport(dryRun: boolean) {
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const rows = parseRows(csvText);
      if (!rows.length) {
        setError("No rows found in CSV");
        return;
      }
      const res = await fetch("/api/admin/feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows, dryRun }),
      });
      const data = (await res.json()) as {
        error?: string;
        result?: FeedResult;
      };
      if (!res.ok) {
        setError(data.error || "Import failed");
        return;
      }
      setResult(data.result ?? null);
      if (dryRun) setDryRunDone(true);
      else setDryRunDone(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setLoading(false);
    }
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result ?? ""));
      setResult(null);
      setDryRunDone(false);
    };
    reader.readAsText(file);
  }

  const templateHeaders = PRODUCT_FEED_TEMPLATE_HEADERS.join(",");

  return (
    <div className="space-y-4">
      <div>
        <label className="label-muted mb-1 block">Upload CSV file</label>
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          className="text-sm"
        />
      </div>
      <div>
        <label htmlFor="csv" className="label-muted mb-1 block">
          Or paste CSV
        </label>
        <textarea
          id="csv"
          rows={10}
          className="input-field font-mono text-xs"
          placeholder={templateHeaders}
          value={csvText}
          onChange={(e) => {
            setCsvText(e.target.value);
            setResult(null);
            setDryRunDone(false);
          }}
        />
      </div>
      <p className="text-xs text-soil-700/60">
        Expected headers: {PRODUCT_FEED_TEMPLATE_HEADERS.join(", ")}
      </p>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button
          type="button"
          disabled={loading || !csvText.trim()}
          onClick={() => runImport(true)}
          className="btn-secondary"
        >
          {loading ? "Running…" : "Dry run"}
        </button>
        <button
          type="button"
          disabled={loading || !csvText.trim() || !dryRunDone}
          onClick={() => runImport(false)}
          className="btn-primary"
        >
          {loading ? "Importing…" : "Commit import"}
        </button>
      </div>
      {!dryRunDone && csvText.trim() && (
        <p className="text-xs text-soil-700/60">
          Run a dry run first before committing.
        </p>
      )}
      {result && (
        <div className="rounded-lg border border-leaf-200 bg-leaf-50/50 p-4 text-sm">
          <p className="font-medium text-leaf-800">Import report</p>
          <ul className="mt-2 space-y-1 text-soil-700">
            <li>Created: {result.created}</li>
            <li>Updated: {result.updated}</li>
            <li>Failed: {result.failed}</li>
          </ul>
          {result.errors.length > 0 && (
            <div className="mt-3 max-h-48 overflow-y-auto">
              <p className="font-medium text-red-700">Errors</p>
              <ul className="mt-1 space-y-1 text-xs text-red-600">
                {result.errors.map((err, i) => (
                  <li key={i}>
                    Row {err.row}
                    {err.sku ? ` (${err.sku})` : ""}: {err.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
