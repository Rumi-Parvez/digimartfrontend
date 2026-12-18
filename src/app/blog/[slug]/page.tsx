import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, Clock, Eye } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SharePanel } from "@/components/shared/share-panel";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1"
).replace(/\/$/, "");

interface BlogDetail {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage?: string | null;
  tags: string[];
  seoTitle?: string;
  seoDescription?: string;
  readTimeMinutes: number;
  views: number;
  authorName: string;
  authorImage?: string | null;
  authorRole: string;
  createdAt: string;
  updatedAt: string;
}

async function fetchBlog(slug: string): Promise<BlogDetail | null> {
  try {
    const res = await fetch(`${API_BASE}/blogs/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: BlogDetail };
    return json.data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchBlog(slug);
  if (!post) {
    return { title: "Article Not Found — DigiMart Blog" };
  }
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  return {
    title: `${title} | DigiMart`,
    description,
    keywords: post.tags.join(", "),
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: post.createdAt,
      authors: [post.authorName],
      images: post.coverImage ? [{ url: post.coverImage }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

function renderContent(content: string) {
  return content.split(/\n{2,}/).map((block, idx) => {
    const trimmed = block.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={idx} className="pt-4 text-2xl font-bold tracking-tight text-black">
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={idx} className="pt-2 text-lg font-bold text-black">
          {trimmed.slice(4)}
        </h3>
      );
    }
    return (
      <p key={idx} className="text-sm leading-7 text-neutral-700 sm:text-base">
        {trimmed}
      </p>
    );
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchBlog(slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    image: post.coverImage || undefined,
    datePublished: post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    author: { "@type": "Person", name: post.authorName },
    publisher: { "@type": "Organization", name: "DigiMart" },
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="w-full flex-1 px-5 py-10 sm:px-8 lg:px-12 lg:py-14 xl:px-16">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs text-neutral-500"
        >
          <Link href="/" className="hover:text-black">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <Link href="/blog" className="hover:text-black">
            Blog
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <span className="truncate font-semibold text-black">{post.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <article className="space-y-6 lg:col-span-8">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-full bg-[#ed6507]/10 px-3 py-1 font-semibold text-[#ed6507]">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1 text-neutral-500">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readTimeMinutes} min read
                </span>
                <span className="inline-flex items-center gap-1 text-neutral-500">
                  <Eye className="h-3.5 w-3.5" />
                  {post.views} views
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-black sm:text-4xl lg:text-5xl">
                {post.title}
              </h1>

              <p className="text-base leading-relaxed text-neutral-600">
                {post.excerpt}
              </p>

              <div className="flex items-center gap-3 border-y border-neutral-200 py-4 text-xs">
                {post.authorImage && (
                  <div className="relative h-9 w-9 overflow-hidden rounded-full border border-neutral-200">
                    <Image
                      src={post.authorImage}
                      alt={post.authorName}
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div>
                  <p className="font-bold text-black">{post.authorName}</p>
                  <p className="capitalize text-neutral-500">
                    {post.authorRole} · {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </header>

            {post.coverImage && (
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                  priority
                />
              </div>
            )}

            <div className="space-y-4 pt-2">{renderContent(post.content)}</div>

            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-neutral-200 pt-6">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-[#ed6507] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to all articles</span>
            </Link>
          </article>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5">
              <SharePanel
                path={`/blog/${post.slug}`}
                title={post.title}
                description={post.excerpt}
                qrFileName={`digimart-blog-${post.slug}-qr`}
                heading="Share Article & QR"
              />
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
