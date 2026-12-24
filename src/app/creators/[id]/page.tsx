"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Loader2,
  Package,
  ShieldCheck,
  Star,
  Store,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { ProductCard, ProductCardData } from "@/components/products/product-card";
import { cn } from "@/lib/utils";

interface PublicSellerPayload {
  seller: {
    id: string;
    name: string;
    image?: string | null;
    bio?: string | null;
    storeName?: string | null;
    storeDescription?: string | null;
    createdAt?: string;
    verified?: boolean;
    verifiedAt?: string | null;
    followersCount?: number;
    isFollowing?: boolean;
  };
  stats: {
    productsCount: number;
    totalSales: number;
    avgRating: number;
  };
  products: ProductCardData[];
}

interface FollowResult {
  creatorId: string;
  following: boolean;
  followersCount: number;
}

function formatMonthYear(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

export default function CreatorProfilePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useCurrentUser();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["public", "seller", id, user?.id ?? "anon"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<PublicSellerPayload>>(`/users/seller/${id}`);
      return res.data.data;
    },
    enabled: Boolean(id),
  });

  const followMutation = useMutation({
    mutationFn: async (currentlyFollowing: boolean) => {
      const res = currentlyFollowing
        ? await api.delete<ApiResponse<FollowResult>>(`/creators/${id}/follow`)
        : await api.post<ApiResponse<FollowResult>>(`/creators/${id}/follow`);
      return res.data.data;
    },
    onSuccess: (result, wasFollowing) => {
      queryClient.setQueryData<PublicSellerPayload>(
        ["public", "seller", id, user?.id ?? "anon"],
        (prev) =>
          prev
            ? {
                ...prev,
                seller: {
                  ...prev.seller,
                  isFollowing: result.following,
                  followersCount: result.followersCount,
                },
              }
            : prev,
      );
      void queryClient.invalidateQueries({ queryKey: ["public", "seller", id] });
      toast.success(
        wasFollowing ? "Unfollowed creator" : "You are now following this creator",
      );
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleFollow = () => {
    if (!data) return;
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/creators/${id}`)}`);
      return;
    }
    followMutation.mutate(Boolean(data.seller.isFollowing));
  };

  const isSelf = Boolean(user?.id && data?.seller.id && user.id === data.seller.id);
  const isFollowing = Boolean(data?.seller.isFollowing);
  const followersCount = data?.seller.followersCount ?? 0;
  const verified = Boolean(data?.seller.verified);
  const memberSince = formatMonthYear(data?.seller.createdAt);
  const verifiedSince = formatMonthYear(data?.seller.verifiedAt);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1 px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/creators"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:text-[#ed6507]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Creators</span>
          </Link>
          <Link
            href="/verification"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:text-[#ed6507]"
          >
            <VerifiedBadge size="xs" />
            <span>How verified badges work</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="h-64 animate-pulse rounded-3xl bg-neutral-100" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-neutral-100" />
              ))}
            </div>
          </div>
        ) : isError || !data ? (
          <div className="glass-panel rounded-3xl px-6 py-16 text-center">
            <Store className="mx-auto mb-3 h-9 w-9 text-neutral-300" />
            <h1 className="text-lg font-bold text-black">Creator Store Not Found</h1>
            <p className="mt-1 text-xs text-neutral-500">
              This creator profile is unavailable.
            </p>
            <Link
              href="/creators"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
            >
              <span>Browse creators</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Store header */}
            <section
              className={cn(
                "glass-panel overflow-hidden rounded-3xl",
                verified && "border-[#ed6507]/30",
              )}
            >
              <div className="p-6 sm:p-8">
                <div className="flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start">
                    <div
                      className={cn(
                        "relative h-24 w-24 shrink-0 overflow-hidden rounded-full border bg-white",
                        verified
                          ? "border-[3px] border-[#ed6507]"
                          : "border-2 border-neutral-200",
                      )}
                    >
                      <Image
                        src={data.seller.image || defaultAvatar}
                        alt={data.seller.storeName || data.seller.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                        priority
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {verified ? (
                          <VerifiedBadge
                            withLabel
                            size="sm"
                            label="Verified Creator"
                          />
                        ) : (
                          <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                            Creator
                          </span>
                        )}
                        {isSelf && (
                          <span className="rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                            Your store
                          </span>
                        )}
                      </div>

                      <h1 className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
                        <span className="break-words">
                          {data.seller.storeName || data.seller.name}
                        </span>
                        {verified && <VerifiedBadge size="lg" />}
                      </h1>
                      <p className="mt-0.5 text-sm text-neutral-500">
                        by <span className="font-semibold text-neutral-700">{data.seller.name}</span>
                      </p>

                      {(data.seller.storeDescription || data.seller.bio) && (
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600">
                          {data.seller.storeDescription || data.seller.bio}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-500">
                        <span className="font-medium">
                          <strong className="font-bold text-black">{followersCount}</strong>{" "}
                          follower{followersCount === 1 ? "" : "s"}
                        </span>
                        {memberSince && (
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5" />
                            Joined {memberSince}
                          </span>
                        )}
                        {verified && verifiedSince && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#ed6507]">
                            <VerifiedBadge size="xs" />
                            Verified {verifiedSince}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={handleFollow}
                        disabled={followMutation.isPending}
                        className={cn(
                          "inline-flex items-center justify-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60",
                          isFollowing
                            ? "border border-neutral-200 bg-white text-black hover:border-[#ed6507] hover:text-[#ed6507]"
                            : "bg-[#ed6507] text-white hover:bg-[#d95804]",
                        )}
                      >
                        {followMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : isFollowing ? (
                          <UserCheck className="h-4 w-4" />
                        ) : (
                          <UserPlus className="h-4 w-4" />
                        )}
                        <span>{isFollowing ? "Following" : "Follow Creator"}</span>
                      </button>
                    )}
                    {isSelf && (
                      <Link
                        href="/dashboard/seller/profile"
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                      >
                        <span>Edit store profile</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Real stats */}
                <div className="mt-8 grid grid-cols-1 gap-3 border-t border-neutral-100 pt-6 sm:grid-cols-3">
                  <div className="rounded-2xl border border-neutral-200 bg-white px-5 py-4">
                    <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                      <Package className="h-3.5 w-3.5 text-neutral-400" />
                      Published assets
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-black">
                      {data.stats.productsCount}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-neutral-200 bg-white px-5 py-4">
                    <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                      <ShieldCheck className="h-3.5 w-3.5 text-neutral-400" />
                      Total sales
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-black">
                      {data.stats.totalSales}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-neutral-200 bg-white px-5 py-4">
                    <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                      {data.stats.avgRating > 0 ? (
                        <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
                      ) : (
                        <Star className="h-3.5 w-3.5 text-neutral-300" />
                      )}
                      Average rating
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-black">
                      {data.stats.avgRating > 0 ? (
                        <>
                          {data.stats.avgRating.toFixed(1)}
                          <span className="text-xs font-medium text-neutral-500">/ 5</span>
                        </>
                      ) : (
                        <span
                          className="text-neutral-300"
                          aria-label="No ratings yet"
                        >
                          —
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Verification trust bar */}
              <div
                className={cn(
                  "flex flex-col gap-4 border-t px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8",
                  verified
                    ? "border-[#ed6507]/20 bg-[#ed6507]/[0.04]"
                    : "border-neutral-100 bg-neutral-50/70",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
                      verified ? "bg-[#ed6507]/10" : "bg-neutral-100",
                    )}
                  >
                    {verified ? (
                      <VerifiedBadge size="lg" label="Verified creator badge" />
                    ) : (
                      <ShieldCheck className="h-5 w-5 text-neutral-400" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-black">
                      {verified
                        ? "DigiMart verified creator"
                        : "This creator is not verified yet"}
                    </p>
                    <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-neutral-600">
                      {verified
                        ? `This creator's identity and business details passed DigiMart's admin review${
                            verifiedSince ? ` and were approved in ${verifiedSince}` : ""
                          }. Look for the orange badge on every product they publish.`
                        : "The orange verified badge is awarded only after a creator submits verification details and an admin approves the request. This store has not completed verification."}
                    </p>
                  </div>
                </div>
                <Link
                  href="/verification"
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507] sm:self-center"
                >
                  <span>How verification works</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>

            {/* Products */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-black sm:text-2xl">
                    Published Products
                  </h2>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {data.products.length} approved asset
                    {data.products.length === 1 ? "" : "s"} available from this creator
                  </p>
                </div>
                {verified && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ed6507]">
                    <VerifiedBadge size="sm" />
                    Verified seller storefront
                  </span>
                )}
              </div>

              {data.products.length === 0 ? (
                <div className="glass-panel flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
                  <Package className="mb-2 h-7 w-7 text-neutral-300" />
                  <p className="text-sm font-semibold text-black">No published products yet</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    This creator has no approved products listed yet.
                  </p>
                  <Link
                    href="/products"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-5 py-2 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                  >
                    <span>Explore the marketplace</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {data.products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
