"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, ExternalLink, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DeleteConfirmDialog } from "@/components/dashboard/delete-confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { BlogItem } from "@/app/blog/page";

export function BlogsManager({ isAdmin = false }: { isAdmin?: boolean }) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [selected, setSelected] = useState<BlogItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogItem | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Creator Guides");
  const [coverImage, setCoverImage] = useState("");
  const [tags, setTags] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [status, setStatus] = useState<"published" | "draft">("published");

  const listQuery = useQuery({
    queryKey: ["dashboard", "blogs", isAdmin ? "admin" : "seller"],
    queryFn: async () => {
      const qs = isAdmin ? "limit=50" : "mine=true&limit=50";
      const res = await api.get<ApiResponse<BlogItem[]>>(`/blogs?${qs}`);
      return res.data.data;
    },
  });

  const resetForm = () => {
    setMode("create");
    setSelected(null);
    setTitle("");
    setCategory("Creator Guides");
    setCoverImage("");
    setTags("");
    setExcerpt("");
    setContent("");
    setSeoTitle("");
    setSeoDescription("");
    setStatus("published");
  };

  const selectForEdit = (post: BlogItem) => {
    setMode("edit");
    setSelected(post);
    setTitle(post.title);
    setCategory(post.category);
    setCoverImage(post.coverImage || "");
    setTags((post.tags || []).join(", "));
    setExcerpt(post.excerpt);
    setContent(post.content);
    setSeoTitle(post.seoTitle || "");
    setSeoDescription(post.seoDescription || "");
    setStatus(post.status === "draft" ? "draft" : "published");
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: title.trim(),
        category: category.trim(),
        coverImage: coverImage.trim() || null,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        excerpt: excerpt.trim(),
        content: content.trim(),
        seoTitle: seoTitle.trim() || title.trim(),
        seoDescription: seoDescription.trim() || excerpt.trim(),
        status,
      };
      if (mode === "create") {
        return api.post("/blogs", payload);
      }
      if (!selected) return null;
      return api.patch(`/blogs/${selected.id}`, payload);
    },
    onSuccess: () => {
      toast.success(mode === "create" ? "Blog article created" : "Blog article updated");
      void queryClient.invalidateQueries({ queryKey: ["dashboard", "blogs"] });
      void queryClient.invalidateQueries({ queryKey: ["public", "blogs"] });
      if (mode === "create") resetForm();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/blogs/${id}`),
    onSuccess: () => {
      toast.success("Blog article deleted");
      if (deleteTarget?.id === selected?.id) resetForm();
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["dashboard", "blogs"] });
      void queryClient.invalidateQueries({ queryKey: ["public", "blogs"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const posts = listQuery.data || [];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="glass-panel rounded-2xl p-5 xl:col-span-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-black">
            Articles ({posts.length})
          </h2>
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ed6507] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#d95804]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Article</span>
          </button>
        </div>

        {listQuery.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="py-12 text-center">
            <BookOpen className="mx-auto mb-2 h-7 w-7 text-neutral-300" />
            <p className="text-sm font-semibold text-black">No blog posts yet</p>
            <p className="mt-1 text-xs text-neutral-500">
              Publish your first SEO article using the inline editor.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {posts.map((p) => (
              <div
                key={p.id}
                onClick={() => selectForEdit(p)}
                className={cn(
                  "cursor-pointer rounded-xl px-3 py-3.5 transition-colors hover:bg-neutral-50",
                  mode === "edit" && selected?.id === p.id && "bg-[#ed6507]/[0.05]",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-black">
                      {p.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      {p.category} · {p.views} views · by {p.authorName}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <StatusBadge status={p.status === "published" ? "active" : "archived"} />
                    <Link
                      href={`/blog/${p.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      title="Open public article"
                      className="rounded-lg border border-neutral-200 p-1 text-neutral-500 hover:border-[#ed6507] hover:text-[#ed6507]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="glass-panel rounded-2xl p-5 xl:col-span-6">
        <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3">
          <div>
            <h3 className="text-base font-bold text-black">
              {mode === "create" ? "Write SEO Blog Article" : "Edit Blog Article"}
            </h3>
            <p className="text-xs text-neutral-500">
              Supports headings (## / ###), custom SEO meta title &amp; description.
            </p>
          </div>
          {mode === "edit" && selected && (
            <button
              type="button"
              onClick={() => setDeleteTarget(selected)}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-3"
        >
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Article Title</Label>
            <Input
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="How to launch your Next.js UI kit in 2026"
              className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Category</Label>
              <Input
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Creator Guides"
                className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Status</Label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value === "draft" ? "draft" : "published")}
                className="h-9 w-full rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-medium text-black"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Cover Image URL</Label>
              <Input
                type="url"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Tags (comma-separated)</Label>
              <Input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="seo, saas, guides"
                className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold">Excerpt (min 10 chars)</Label>
            <Textarea
              required
              minLength={10}
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="rounded-xl border-neutral-200 bg-white text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold">Content (min 40 chars)</Label>
            <Textarea
              required
              minLength={40}
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={"## Section Heading\nWrite your article paragraphs separated by blank lines..."}
              className="rounded-xl border-neutral-200 bg-white text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-neutral-100 pt-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">SEO Meta Title</Label>
              <Input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Optional custom meta title"
                className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">SEO Meta Description</Label>
              <Input
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Optional meta description"
                className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white hover:bg-[#d95804] disabled:opacity-50"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{mode === "create" ? "Publish Article" : "Save Changes"}</span>
          </button>
        </form>
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Blog Article"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
}
