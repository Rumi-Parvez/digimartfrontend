"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Clock, Eye, PenSquare, Search } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface BlogItem {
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
  status: string;
  readTimeMinutes: number;
  views: number;
  authorId: string;
  authorName: string;
  authorImage?: string | null;
  authorRole: string;
  createdAt: string;
}

const CATEGORIES = ["", "Creator Guides", "Engineering", "Growth", "Design", "Guides"];

export default function BlogPage() {
  const { isAuthenticated, role } = useCurrentUser();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const canWrite = isAuthenticated && (role === "seller" || role === "admin");

  const { data, isLoading } = useQuery({
    queryKey: ["public", "blogs", search, category],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "24" });
      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);
      const res = await api.get<ApiResponse<BlogItem[]>>(`/blogs?${params}`);
      return res.data.data;
    },
  });

  const posts = data || [];

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1 px-5 py-12 sm:px-8 lg:px-12 lg:py-16 xl:px-16">
        <div className="mb-10 flex flex-col gap-5 border-b border-neutral-200 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-[#f7f7f8] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#ed6507]">
              <BookOpen className="h-3.5 w-3.5" />
              Editorial &amp; SEO Insights
            </span>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] text-black sm:text-5xl">
              DigiMart Blog
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-neutral-600 sm:text-base">
              Playbooks, engineering guides, and creator stories written by DigiMart
              sellers and administrators.
            </p>
          </div>

          {canWrite && (
            <Link
              href={role === "admin" ? "/dashboard/admin/blogs" : "/dashboard/seller/blogs"}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#ed6507] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
            >
              <PenSquare className="h-4 w-4" />
              <span>Manage / Write Blog</span>
            </Link>
          )}
        </div>

        {/* Search & Category Filters */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c || "all"}
                type="button"
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  category === c
                    ? "border-[#ed6507] bg-[#ed6507] text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
                )}
              >
                {c || "All Topics"}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="h-10 rounded-full border-neutral-200 bg-white pl-10 text-xs"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-white py-16 text-center">
            <BookOpen className="mx-auto mb-3 h-9 w-9 text-neutral-300" />
            <p className="text-base font-bold text-black">No articles found</p>
            <p className="mt-1 text-xs text-neutral-500">
              Try a different topic or search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, idx) => (
              <MotionReveal key={post.id} delay={idx * 0.05}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-colors hover:border-[#ed6507]"
                >
                  {post.coverImage && (
                    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-neutral-100 bg-neutral-50">
                      <Image
                        src={post.coverImage}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-full bg-[#ed6507]/10 px-2.5 py-0.5 font-semibold text-[#ed6507]">
                          {post.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-neutral-400">
                          <Clock className="h-3 w-3" />
                          {post.readTimeMinutes} min read
                        </span>
                        <span className="inline-flex items-center gap-1 text-neutral-400">
                          <Eye className="h-3 w-3" />
                          {post.views}
                        </span>
                      </div>

                      <h2 className="mt-3 text-lg font-bold leading-snug text-black transition-colors group-hover:text-[#ed6507]">
                        {post.title}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-neutral-600">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-3.5 text-xs">
                      <div>
                        <p className="font-semibold text-black">{post.authorName}</p>
                        <p className="text-[10px] text-neutral-400">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#ed6507]">
                        Read <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </MotionReveal>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
