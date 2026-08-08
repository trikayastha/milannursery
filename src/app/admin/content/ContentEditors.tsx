"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Module = {
  id: string;
  key: string;
  title: string | null;
  enabled: boolean;
  sortOrder: number;
};

export function ModulesEditor({ modules: initial }: { modules: Module[] }) {
  const router = useRouter();
  const [modules, setModules] = useState(initial);
  const [loading, setLoading] = useState(false);

  function toggleEnabled(id: string) {
    setModules((mods) =>
      mods.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m))
    );
  }

  function moveUp(index: number) {
    if (index === 0) return;
    setModules((mods) => {
      const next = [...mods];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next.map((m, i) => ({ ...m, sortOrder: i }));
    });
  }

  function moveDown(index: number) {
    if (index >= modules.length - 1) return;
    setModules((mods) => {
      const next = [...mods];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next.map((m, i) => ({ ...m, sortOrder: i }));
    });
  }

  async function save() {
    setLoading(true);
    try {
      await fetch("/api/admin/modules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modules: modules.map((m) => ({
            id: m.id,
            enabled: m.enabled,
            sortOrder: m.sortOrder,
          })),
        }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <ul className="space-y-2">
        {modules.map((mod, index) => (
          <li
            key={mod.id}
            className="flex items-center gap-3 rounded-md border border-leaf-100 bg-white px-3 py-2"
          >
            <label className="flex flex-1 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={mod.enabled}
                onChange={() => toggleEnabled(mod.id)}
                className="rounded border-leaf-300 text-leaf-700"
              />
              <span className="font-medium text-soil-800">
                {mod.title || mod.key}
              </span>
              <span className="text-soil-700/50">({mod.key})</span>
            </label>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => moveUp(index)}
                disabled={index === 0}
                className="rounded px-2 py-1 text-xs text-leaf-700 hover:bg-leaf-50 disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveDown(index)}
                disabled={index === modules.length - 1}
                className="rounded px-2 py-1 text-xs text-leaf-700 hover:bg-leaf-50 disabled:opacity-30"
              >
                ↓
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={save}
        disabled={loading}
        className="btn-primary mt-4"
      >
        {loading ? "Saving…" : "Save module order"}
      </button>
    </div>
  );
}

export function BranchForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/admin/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, address, phone }),
      });
      setName("");
      setAddress("");
      setPhone("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap gap-2">
      <input
        required
        placeholder="Branch name"
        className="input-field min-w-[140px] flex-1"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        placeholder="Address"
        className="input-field min-w-[140px] flex-1"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />
      <input
        placeholder="Phone"
        className="input-field !w-32"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <button type="submit" disabled={loading} className="btn-secondary !py-2">
        Add branch
      </button>
    </form>
  );
}

export function YoutubeSetting({ initialUrl }: { initialUrl: string }) {
  const router = useRouter();
  const [url, setUrl] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setLoading(true);
    setSaved(false);
    try {
      await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ youtube_url: url }),
      });
      setSaved(true);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        className="input-field min-w-[280px] flex-1"
        placeholder="https://youtube.com/watch?v=…"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <button
        type="button"
        onClick={save}
        disabled={loading}
        className="btn-secondary !py-2"
      >
        {loading ? "…" : "Save"}
      </button>
      {saved && <span className="text-sm text-leaf-700">Saved</span>}
    </div>
  );
}
