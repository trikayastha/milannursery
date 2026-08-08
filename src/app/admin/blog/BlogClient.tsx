"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function BlogCreateForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [coverImageAlt, setCoverImageAlt] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [tags, setTags] = useState("");
  const [published, setPublished] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          excerpt,
          coverImageUrl,
          coverImageAlt,
          seoTitle,
          seoDescription,
          tags,
          published,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Create failed");
        return;
      }
      setTitle("");
      setBody("");
      setExcerpt("");
      setCoverImageUrl("");
      setCoverImageAlt("");
      setSeoTitle("");
      setSeoDescription("");
      setTags("");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="title" className="label-muted mb-1 block">
          Title
        </label>
        <input
          id="title"
          required
          className="input-field"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="excerpt" className="label-muted mb-1 block">
          Excerpt
        </label>
        <input
          id="excerpt"
          className="input-field"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="body" className="label-muted mb-1 block">
          Body
        </label>
        <textarea
          id="body"
          required
          rows={6}
          className="input-field"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </div>
      <fieldset className="rounded-lg border border-leaf-100 p-4">
        <legend className="px-1 text-sm font-semibold text-leaf-800">
          Cover image
        </legend>
        <div className="mt-2 space-y-4">
          <div>
            <label htmlFor="coverImageUrl" className="label-muted mb-1 block">
              Cover image URL
            </label>
            <input
              id="coverImageUrl"
              className="input-field"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div>
            <label htmlFor="coverImageAlt" className="label-muted mb-1 block">
              Cover image alt text
            </label>
            <input
              id="coverImageAlt"
              className="input-field"
              value={coverImageAlt}
              onChange={(e) => setCoverImageAlt(e.target.value)}
            />
          </div>
          {coverImageUrl.trim() && (
            <div className="relative h-40 w-full max-w-md overflow-hidden rounded-lg border border-leaf-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImageUrl}
                alt={coverImageAlt || "Cover preview"}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>
      </fieldset>
      <fieldset className="rounded-lg border border-leaf-100 p-4">
        <legend className="px-1 text-sm font-semibold text-leaf-800">SEO</legend>
        <div className="mt-2 space-y-4">
          <div>
            <label htmlFor="seoTitle" className="label-muted mb-1 block">
              SEO title
            </label>
            <input
              id="seoTitle"
              className="input-field"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="seoDescription" className="label-muted mb-1 block">
              SEO description
            </label>
            <textarea
              id="seoDescription"
              rows={2}
              className="input-field"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="tags" className="label-muted mb-1 block">
              Tags (comma-separated)
            </label>
            <input
              id="tags"
              className="input-field"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="indoor, care tips, monsoon"
            />
          </div>
        </div>
      </fieldset>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="rounded border-leaf-300 text-leaf-700"
        />
        Publish immediately
      </label>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? "Creating…" : "Create post"}
      </button>
    </form>
  );
}

export function BlogPublishToggle({
  postId,
  published,
}: {
  postId: string;
  published: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      await fetch("/api/admin/blog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: postId, published: !published }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className="text-xs text-leaf-700 hover:underline disabled:opacity-50"
    >
      {loading ? "…" : published ? "Unpublish" : "Publish"}
    </button>
  );
}
