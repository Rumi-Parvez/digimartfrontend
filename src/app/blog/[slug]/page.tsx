import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock,
  Eye,
  PenLine,
  Share2,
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

interface RelatedBlog {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  coverImage?: string | null;
  readTimeMinutes: number;
  createdAt: string;
}

interface ContentHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

async function fetchBlog(slug: string): Promise<BlogDetail | null> {
  try {
    const res = await fetch(`${API_BASE}/blogs/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });

    if (!res.ok) return null;

    const json = (await res.json()) as {
      data?: BlogDetail;
    };

    return json.data || null;
  } catch {
    return null;
  }
}

async function fetchRelatedPosts(
  category: string,
  currentSlug: string,
): Promise<RelatedBlog[]> {
  const load = async (query: string): Promise<RelatedBlog[]> => {
    const res = await fetch(`${API_BASE}/blogs?${query}`, { cache: "no-store" });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: RelatedBlog[] };
    return Array.isArray(json.data) ? json.data : [];
  };

  try {
    const params = new URLSearchParams({ limit: "4" });
    if (category) params.set("category", category);
    let items = (await load(params.toString())).filter(
      (item) => item.slug !== currentSlug,
    );

    if (items.length === 0) {
      items = (await load("limit=4")).filter((item) => item.slug !== currentSlug);
    }

    return items.slice(0, 3);
  } catch {
    return [];
  }
}

function extractHeadings(content: string): ContentHeading[] {
  const headings: ContentHeading[] = [];
  for (const block of content.split(/\n{2,}/)) {
    const trimmed = block.trim();
    if (trimmed.startsWith("## ")) {
      headings.push({
        id: `section-${headings.length}`,
        text: trimmed.slice(3).trim(),
        level: 2,
      });
    } else if (trimmed.startsWith("### ")) {
      headings.push({
        id: `section-${headings.length}`,
        text: trimmed.slice(4).trim(),
        level: 3,
      });
    }
  }
  return headings;
}

function renderContent(content: string) {
  let headingIndex = 0;

  return content.split(/\n{2,}/).map((block, idx) => {
    const trimmed = block.trim();
    if (!trimmed) return null;

    if (trimmed.startsWith("## ")) {
      const id = `section-${headingIndex++}`;
      return (
        <h2
          key={idx}
          id={id}
          className="scroll-mt-28 break-words pt-4 text-xl font-extrabold leading-snug tracking-tight text-black [overflow-wrap:anywhere] sm:pt-5 sm:text-2xl"
        >
          {trimmed.slice(3)}
        </h2>
      );
    }

    if (trimmed.startsWith("### ")) {
      const id = `section-${headingIndex++}`;
      return (
        <h3
          key={idx}
          id={id}
          className="scroll-mt-28 break-words pt-2 text-lg font-bold leading-snug text-black [overflow-wrap:anywhere] sm:text-xl"
        >
          {trimmed.slice(4)}
        </h3>
      );
    }

    if (trimmed === "---" || trimmed === "***") {
      return <hr key={idx} className="border-neutral-200" />;
    }

    const lines = trimmed.split("\n");

    if (lines.every((line) => /^\s*[-*]\s+/.test(line))) {
      return (
        <ul
          key={idx}
          className="list-disc space-y-2 pl-5 text-sm leading-7 text-neutral-700 marker:text-[#ed6507] sm:text-[15px] sm:leading-8"
        >
          {lines.map((line, i) => (
            <li key={i} className="break-words [overflow-wrap:anywhere]">
              {line.replace(/^\s*[-*]\s+/, "")}
            </li>
          ))}
        </ul>
      );
    }

    if (lines.every((line) => /^\s*\d+[.)]\s+/.test(line))) {
      return (
        <ol
          key={idx}
          className="list-decimal space-y-2 pl-5 text-sm leading-7 text-neutral-700 marker:font-semibold marker:text-[#ed6507] sm:text-[15px] sm:leading-8"
        >
          {lines.map((line, i) => (
            <li key={i} className="break-words [overflow-wrap:anywhere]">
              {line.replace(/^\s*\d+[.)]\s+/, "")}
            </li>
          ))}
        </ol>
      );
    }

    if (lines.every((line) => /^\s*>\s?/.test(line))) {
      return (
        <blockquote
          key={idx}
          className="rounded-r-xl border-l-4 border-[#ed6507] bg-[#ed6507]/[0.06] px-4 py-3 text-sm italic leading-7 text-neutral-700 sm:px-5"
        >
          {lines.map((line, i) => (
            <p key={i} className="break-words [overflow-wrap:anywhere]">
              {line.replace(/^\s*>\s?/, "")}
            </p>
          ))}
        </blockquote>
      );
    }

    return (
      <p
        key={idx}
        className="whitespace-pre-line break-words text-sm leading-7 text-neutral-700 [overflow-wrap:anywhere] sm:text-[15px] sm:leading-8"
      >
        {trimmed}
      </p>
    );
  });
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

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await fetchBlog(slug);

  if (!post) notFound();

  const [relatedPosts] = await Promise.all([
    fetchRelatedPosts(post.category, post.slug),
  ]);
  const headings = extractHeadings(post.content);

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

  const publishedDate = new Date(post.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const updatedDate =
    post.updatedAt && post.updatedAt !== post.createdAt
      ? new Date(post.updatedAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : null;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-[#0a0a0a]">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />

      <main className="mx-auto w-full max-w-[1400px] min-w-0 flex-1 px-4 pb-16 pt-5 sm:px-6 sm:pt-7 lg:px-10 lg:pb-20 lg:pt-9">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex min-w-0 items-center gap-1.5 text-[11px] text-neutral-500 sm:mb-7 sm:text-xs"
        >
          <Link href="/" className="shrink-0 transition-colors hover:text-black">
            Home
          </Link>

          <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />

          <Link
            href="/blog"
            className="shrink-0 transition-colors hover:text-black"
          >
            Blog
          </Link>

          <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />

          <span className="min-w-0 flex-1 truncate font-medium text-black">
            {post.title}
          </span>
        </nav>

        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.52fr)] lg:gap-10">
          {/* =====================================
              ARTICLE
          ===================================== */}
          <article className="min-w-0 space-y-7 sm:space-y-9">
            <header className="min-w-0 space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] sm:text-xs">
                <Link
                  href={`/blog?category=${encodeURIComponent(post.category)}`}
                  className="max-w-full truncate rounded-full bg-[#ed6507]/10 px-3 py-1 text-[11px] font-semibold text-[#ed6507] transition-colors hover:bg-[#ed6507]/15"
                >
                  {post.category}
                </Link>

                <span className="inline-flex items-center gap-1 whitespace-nowrap text-neutral-500">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  {post.readTimeMinutes} min read
                </span>

                <span className="inline-flex items-center gap-1 whitespace-nowrap text-neutral-500">
                  <Eye className="h-3.5 w-3.5 shrink-0" />
                  {post.views.toLocaleString()} views
                </span>

                <span className="inline-flex items-center gap-1 whitespace-nowrap text-neutral-500">
                  <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                  {publishedDate}
                </span>
              </div>

              <h1 className="break-words text-[clamp(1.8rem,5.5vw,3.1rem)] font-extrabold leading-[1.12] tracking-[-0.035em] text-black [overflow-wrap:anywhere]">
                {post.title}
              </h1>

              <p className="break-words text-sm leading-7 text-neutral-600 [overflow-wrap:anywhere] sm:text-base sm:leading-8">
                {post.excerpt}
              </p>

              <div className="flex min-w-0 flex-wrap items-center gap-3 border-y border-neutral-100 py-4">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
                  {post.authorImage ? (
                    <Image
                      src={post.authorImage}
                      alt={post.authorName}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xs font-bold text-neutral-500">
                      {post.authorName.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-black sm:text-sm">
                    {post.authorName}
                  </p>
                  <p className="truncate text-[11px] text-neutral-500 sm:text-xs">
                    <span className="capitalize">{post.authorRole}</span>
                    <span className="mx-1.5">·</span>
                    {publishedDate}
                    {updatedDate ? ` · Updated ${updatedDate}` : ""}
                  </p>
                </div>
              </div>
            </header>

            {post.coverImage && (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 sm:aspect-[16/9]">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 62vw"
                  className="object-cover"
                  priority
                />
              </div>
            )}

            {/* Article Body */}
            <div className="min-w-0 space-y-5 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-7 lg:p-8">
              {renderContent(post.content)}
            </div>

            {post.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-5 sm:pt-6">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/blog?search=${encodeURIComponent(tag)}`}
                    className="max-w-full break-words rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507] sm:text-xs"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-5">
              <Link
                href="/blog"
                className="inline-flex min-h-10 items-center gap-2 rounded-full text-xs font-semibold text-[#ed6507] transition hover:gap-3 hover:underline sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Back to all articles</span>
              </Link>

              <Link
                href="/products"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                <span>Explore Digital Products</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>

          {/* =====================================
              SIDEBAR — sticky on desktop only.
              On mobile the aside flows after the article and the
              SharePanel is placed last (bottom), never sticky.
          ===================================== */}
          <aside className="min-w-0">
            <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain lg:pb-1 lg:pr-1 [scrollbar-width:thin]">
              {/* SHARE — desktop top, mobile bottom */}
              <div className="order-4 lg:order-1">
                <SharePanel
                  path={`/blog/${post.slug}`}
                  title={post.title}
                  description={post.excerpt}
                  qrFileName={`digimart-blog-${post.slug}-qr`}
                  heading="Share Article & QR"
                />
              </div>

              {/* TABLE OF CONTENTS */}
              {headings.length > 0 && (
                <div className="order-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 lg:order-2">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-neutral-500">
                    <BookOpen className="h-3.5 w-3.5 text-[#ed6507]" />
                    In this article
                  </p>
                  <nav aria-label="Table of contents" className="mt-3 space-y-1">
                    {headings.map((heading) => (
                      <a
                        key={heading.id}
                        href={`#${heading.id}`}
                        className={
                          heading.level === 3
                            ? "block rounded-lg py-1.5 pl-5 pr-2 text-xs leading-5 text-neutral-500 transition-colors hover:bg-neutral-50 hover:text-[#ed6507]"
                            : "block rounded-lg py-1.5 pr-2 text-xs font-semibold leading-5 text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-[#ed6507]"
                        }
                      >
                        {heading.text}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {/* AUTHOR CARD — mobile first, desktop after TOC */}
              <div className="order-1 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 lg:order-3">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-neutral-500">
                  <PenLine className="h-3.5 w-3.5 text-[#ed6507]" />
                  Written by
                </p>
                <div className="mt-3 flex min-w-0 items-center gap-3">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
                    {post.authorImage ? (
                      <Image
                        src={post.authorImage}
                        alt={post.authorName}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-sm font-bold text-neutral-500">
                        {post.authorName.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-black">
                      {post.authorName}
                    </p>
                    <p className="truncate text-[11px] capitalize text-neutral-500">
                      {post.authorRole} · DigiMart Contributor
                    </p>
                  </div>
                </div>
              </div>

              {/* RELATED ARTICLES */}
              {relatedPosts.length > 0 && (
                <div className="order-2 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 lg:order-4">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-neutral-500">
                    <Share2 className="h-3.5 w-3.5 text-[#ed6507]" />
                    More from {post.category}
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {relatedPosts.map((item) => (
                      <Link
                        key={item.id}
                        href={`/blog/${item.slug}`}
                        className="group flex min-w-0 gap-3 rounded-xl border border-neutral-200 bg-white p-2.5 transition-colors hover:border-[#ed6507]"
                      >
                        <span className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                          {item.coverImage ? (
                            <Image
                              src={item.coverImage}
                              alt={item.title}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center text-neutral-400">
                              <BookOpen className="h-5 w-5" />
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[10px] font-bold uppercase tracking-wide text-[#ed6507]">
                            {item.category}
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-xs font-bold leading-5 text-black transition-colors group-hover:text-[#ed6507]">
                            {item.title}
                          </span>
                          <span className="mt-1 flex items-center gap-1 text-[10px] text-neutral-400">
                            <Clock className="h-3 w-3" />
                            {item.readTimeMinutes} min read
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
