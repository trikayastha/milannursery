import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { getBlogPost } from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Article" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || undefined,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: post.author },
  };

  return (
    <article className="container-page py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <p className="text-sm text-leaf-700">{post.author}</p>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl">{post.title}</h1>
      {post.coverImageUrl && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl">
          <Image
            src={post.coverImageUrl}
            alt={post.coverImageAlt || post.title}
            fill
            className="object-cover"
            sizes="900px"
            priority
          />
        </div>
      )}
      <div className="prose-milan mt-10 max-w-3xl space-y-4 text-soil-800">
        {post.body.split("\n").map((line, i) => {
          if (line.startsWith("## "))
            return (
              <h2 key={i} className="font-display text-2xl pt-4">
                {line.replace("## ", "")}
              </h2>
            );
          if (line.startsWith("- "))
            return (
              <li key={i} className="ml-5 list-disc">
                {line.replace("- ", "")}
              </li>
            );
          if (!line.trim()) return null;
          return (
            <p key={i} className="leading-relaxed">
              {line}
            </p>
          );
        })}
      </div>
    </article>
  );
}
