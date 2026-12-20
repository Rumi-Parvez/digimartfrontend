import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Eye,
} from "lucide-react";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SharePanel } from "@/components/shared/share-panel";
import { getBackendApiBaseUrl } from "@/lib/backend-api-url";

const API_BASE = getBackendApiBaseUrl();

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
    const res = await fetch(
      `${API_BASE}/blogs/${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    );

    if (!res.ok) return null;

    const json = (await res.json()) as {
      data?: BlogDetail;
    };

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
    return {
      title: "Article Not Found — DigiMart Blog",
    };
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
      images: post.coverImage
        ? [{ url: post.coverImage }]
        : [],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.coverImage
        ? [post.coverImage]
        : [],
    },
  };
}

function renderContent(content: string) {
  return content.split(/\n{2,}/).map((block, idx) => {
    const trimmed = block.trim();

    if (!trimmed) return null;

    if (trimmed.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="break-words pt-5 text-xl font-bold leading-tight tracking-tight text-black sm:pt-6 sm:text-2xl lg:text-3xl"
        >
          {trimmed.slice(3)}
        </h2>
      );
    }

    if (trimmed.startsWith("### ")) {
      return (
        <h3
          key={idx}
          className="break-words pt-3 text-lg font-bold leading-snug text-black sm:text-xl"
        >
          {trimmed.slice(4)}
        </h3>
      );
    }

    return (
      <p
        key={idx}
        className="break-words text-sm leading-7 text-neutral-700 [overflow-wrap:anywhere] sm:text-base sm:leading-8"
      >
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
    author: {
      "@type": "Person",
      name: post.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "DigiMart",
    },
  };

  const publishedDate = new Date(
    post.createdAt
  ).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-[#0a0a0a]">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 sm:py-9 md:px-8 lg:px-12 lg:py-14 xl:px-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex min-w-0 flex-wrap items-center gap-1.5 text-[11px] text-neutral-500 sm:mb-8 sm:gap-2 sm:text-xs"
        >
          <Link
            href="/"
            className="shrink-0 transition hover:text-black"
          >
            Home
          </Link>

          <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />

          <Link
            href="/blog"
            className="shrink-0 transition hover:text-black"
          >
            Blog
          </Link>

          <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />

          <span className="min-w-0 max-w-[55%] truncate font-semibold text-black sm:max-w-[65%]">
            {post.title}
          </span>
        </nav>

        {/* Main Layout */}
        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          {/* Article */}
          <article className="min-w-0 space-y-6 sm:space-y-8 lg:col-span-8">
            {/* Article Header */}
            <header className="min-w-0 space-y-4 sm:space-y-5">
              {/* Category and Meta */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] sm:gap-x-4 sm:text-xs">
                <span className="max-w-full break-words rounded-full bg-[#ed6507]/10 px-3 py-1.5 font-semibold text-[#ed6507]">
                  {post.category}
                </span>

                <span className="inline-flex items-center gap-1 whitespace-nowrap text-neutral-500">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  {post.readTimeMinutes} min read
                </span>

                <span className="inline-flex items-center gap-1 whitespace-nowrap text-neutral-500">
                  <Eye className="h-3.5 w-3.5 shrink-0" />
                  {post.views} views
                </span>
              </div>

              {/* Title */}
              <h1 className="break-words text-[clamp(1.8rem,6vw,3.5rem)] font-extrabold leading-[1.15] tracking-[-0.035em] text-black [overflow-wrap:anywhere]">
                {post.title}
              </h1>

              {/* Excerpt */}
              <p className="break-words text-sm leading-7 text-neutral-600 [overflow-wrap:anywhere] sm:text-base sm:leading-8 lg:text-lg">
                {post.excerpt}
              </p>

              {/* Author Information */}
              <div className="flex min-w-0 items-center gap-3 border-y border-neutral-200 py-4 sm:py-5">
                {post.authorImage && (
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-neutral-200 sm:h-11 sm:w-11">
                    <Image
                      src={post.authorImage}
                      alt={post.authorName}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="break-words text-xs font-bold text-black sm:text-sm">
                    {post.authorName}
                  </p>

                  <p className="mt-1 break-words text-[11px] leading-5 text-neutral-500 sm:text-xs">
                    <span className="capitalize">
                      {post.authorRole}
                    </span>
                    <span className="mx-1.5">·</span>
                    {publishedDate}
                  </p>
                </div>
              </div>
            </header>

            {/* Cover Image */}
            {post.coverImage && (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 sm:aspect-[16/9] sm:rounded-2xl">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 66vw"
                  className="object-cover"
                  priority
                />
              </div>
            )}

            {/* Article Content */}
            <div className="min-w-0 space-y-4 pt-1 sm:space-y-5 sm:pt-2">
              {renderContent(post.content)}
            </div>

            {/* Tags */}
            {post.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-5 sm:pt-6">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="max-w-full break-words rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[11px] font-medium text-neutral-700 sm:text-xs"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Back to Blog */}
            <div className="border-t border-neutral-100 pt-5">
              <Link
                href="/blog"
                className="inline-flex min-h-10 items-center gap-2 rounded-full text-xs font-semibold text-[#ed6507] transition hover:gap-3 hover:underline sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Back to all articles</span>
              </Link>
            </div>
          </article>

          {/* Sidebar / Share Panel */}
          <aside className="min-w-0 lg:col-span-4">
            <div className="space-y-5 lg:sticky lg:top-24">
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
