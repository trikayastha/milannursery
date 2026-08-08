"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import slugify from "slugify";

type Category = { id: string; name: string };

export function ProductCreateForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [price, setPrice] = useState("");
  const [size, setSize] = useState("Default");
  const [color, setColor] = useState("");
  const [stock, setStock] = useState("0");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const slug = useMemo(
    () => (name ? slugify(name, { lower: true, strict: true }) : ""),
    [name]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          categoryId,
          price: Number(price),
          size,
          color: color || undefined,
          stock: Number(stock),
          description,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Create failed");
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <div>
        <label htmlFor="name" className="label-muted mb-1 block">
          Name
        </label>
        <input
          id="name"
          required
          className="input-field"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div>
        <label className="label-muted mb-1 block">Slug (auto)</label>
        <input className="input-field bg-leaf-50/50" value={slug} readOnly />
      </div>
      <div>
        <label htmlFor="category" className="label-muted mb-1 block">
          Category
        </label>
        <select
          id="category"
          required
          className="input-field"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className="label-muted mb-1 block">
            Price (NPR)
          </label>
          <input
            id="price"
            type="number"
            required
            min="0"
            step="0.01"
            className="input-field"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="stock" className="label-muted mb-1 block">
            Stock
          </label>
          <input
            id="stock"
            type="number"
            min="0"
            className="input-field"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="size" className="label-muted mb-1 block">
            Size
          </label>
          <input
            id="size"
            className="input-field"
            value={size}
            onChange={(e) => setSize(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="color" className="label-muted mb-1 block">
            Color (optional)
          </label>
          <input
            id="color"
            className="input-field"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </div>
      </div>
      <div>
        <label htmlFor="description" className="label-muted mb-1 block">
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          className="input-field"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? "Creating…" : "Create product"}
      </button>
    </form>
  );
}
