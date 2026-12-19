"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Phone,
  Send,
  Store,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/hooks/use-current-user";

interface MySellerApp {
  id: string;
  storeName: string;
  storeDescription: string;
  phone?: string | null;
  website?: string | null;
  status: string;
  rejectionReason?: string | null;
  submittedAt?: string;
}

const PHONE_PATTERN = /^[0-9+\-\s()]{6,20}$/;
const WEBSITE_PATTERN = /^https?:\/\/[^\s]+$/i;

export default function ApplySellerPage() {
  const queryClient = useQueryClient();
  const { user, role, isLoading: userLoading } = useCurrentUser();
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const prefilledFor = useRef<string | null>(null);

  const isBuyer = role === "buyer";

  const { data: application, isLoading: appLoading } = useQuery({
    queryKey: ["buyer", "seller-application", user?.id],
    enabled: Boolean(user) && isBuyer,
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ application: MySellerApp | null }>>(
        "/seller-applications/me",
      );
      return res.data.data.application;
    },
  });

  // Pre-fill the form from the buyer's existing account data (or previous application).
  useEffect(() => {
    if (!user || !isBuyer || userLoading || appLoading) return;
    const signature = `${user.id}:${application?.id ?? "new"}:${application?.status ?? "none"}`;
    if (prefilledFor.current === signature) return;
    prefilledFor.current = signature;

    setStoreName(application?.storeName ?? user.storeName ?? "");
    setStoreDescription(
      application?.storeDescription ?? user.storeDescription ?? user.bio ?? "",
    );
    setPhone(application?.phone ?? user.phone ?? "");
    setWebsite(application?.website ?? "");
  }, [user, isBuyer, userLoading, appLoading, application]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/seller-applications", {
        storeName: storeName.trim(),
        storeDescription: storeDescription.trim(),
        phone: phone.trim() || undefined,
        website: website.trim() || undefined,
      });
      return res.data as ApiResponse<unknown>;
    },
    onSuccess: (res) => {
      toast.success(res.message || "Seller application submitted!");
      void queryClient.invalidateQueries({ queryKey: ["buyer", "seller-application"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const canApply = !application || application.status === "rejected";
  const loading = userLoading || (isBuyer && appLoading);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (storeName.trim().length < 2) {
      toast.error("Store name must be at least 2 characters.");
      return;
    }
    if (storeDescription.trim().length < 20) {
      toast.error("Store description must be at least 20 characters.");
      return;
    }
    if (phone.trim() && !PHONE_PATTERN.test(phone.trim())) {
      toast.error("Enter a valid phone number (6–20 digits).");
      return;
    }
    if (website.trim() && !WEBSITE_PATTERN.test(website.trim())) {
      toast.error("Website must be a valid http(s) URL.");
      return;
    }
    submitMutation.mutate();
  };

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Become a Seller"
      subtitle="Apply to publish and monetize your digital products on DigiMart"
    >
      <div className="mx-auto max-w-2xl space-y-6">
        {loading ? (
          <div className="space-y-4">
            <div className="h-28 animate-pulse rounded-2xl bg-neutral-100" />
            <div className="h-64 animate-pulse rounded-2xl bg-neutral-100" />
          </div>
        ) : !isBuyer ? (
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ed6507]/10 text-[#ed6507]">
                <Store className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-black">
                  {role === "admin"
                    ? "You're signed in as an administrator"
                    : "Your seller account is already active"}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                  {role === "admin"
                    ? "Seller applications are reviewed from the admin dashboard. Switch to the admin workspace to manage requests."
                    : "You can publish products and manage your creator store from the seller workspace. Buyer applications are only needed for buyer accounts."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={role === "admin" ? "/dashboard/admin/seller-applications" : "/dashboard/seller/products"}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#ed6507] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
                  >
                    <span>
                      {role === "admin" ? "Review Seller Applications" : "Open Seller Workspace"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {role === "seller" && (
                    <Link
                      href="/dashboard/seller/profile"
                      className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                    >
                      <Store className="h-3.5 w-3.5" />
                      <span>Edit Store Profile</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Buyer account snapshot used to pre-fill the application */}
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
                  <UserIcon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold text-black">Applying with your buyer account</h2>
                  <p className="mt-0.5 text-[11px] text-neutral-500">
                    Your current profile details are pre-filled below. You can update your name, phone, or bio anytime from your profile page.
                  </p>
                  <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                    <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2">
                      <UserIcon className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                      <span className="truncate font-medium text-black">{user?.name}</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                      <span className="truncate font-medium text-black">{user?.email}</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                      <span className="truncate font-medium text-black">
                        {user?.phone || "No phone saved yet"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {application && (
              <div className="glass-panel space-y-3 rounded-2xl p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-[#ed6507]" />
                    <h2 className="text-base font-bold text-black">
                      Application Status: {application.storeName}
                    </h2>
                  </div>
                  <StatusBadge status={application.status} />
                </div>

                <p className="text-xs leading-relaxed text-neutral-600">
                  {application.storeDescription}
                </p>

                {application.status === "pending" && (
                  <div className="flex items-start gap-2 rounded-xl border border-[#ed6507]/20 bg-[#ed6507]/[0.05] p-3 text-xs text-neutral-700">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#ed6507]" />
                    <span>
                      Your application is in the review queue. An admin will approve or reject it shortly — you&apos;ll receive a notification when it&apos;s reviewed.
                    </span>
                  </div>
                )}

                {application.status === "approved" && (
                  <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>Your application was approved. Open your seller dashboard to start publishing.</span>
                  </div>
                )}

                {application.rejectionReason && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <span className="font-semibold">Feedback: </span>
                      {application.rejectionReason}
                    </span>
                  </div>
                )}
              </div>
            )}

            {canApply && (
              <div className="glass-panel rounded-2xl p-6">
                <div className="mb-5 border-b border-neutral-200 pb-4">
                  <h3 className="text-base font-bold text-black">
                    {application?.status === "rejected"
                      ? "Update & Re-apply for a Creator Store"
                      : "Creator Store Application"}
                  </h3>
                  <p className="mt-1 text-xs text-neutral-500">
                    Tell the admin team about your store. We pre-filled everything we already know about you.
                  </p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="storeName" className="text-xs font-semibold">
                      Store Name
                    </Label>
                    <Input
                      id="storeName"
                      required
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="PixelCraft Studio"
                      className="h-10 rounded-xl border-neutral-200 bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="storeDescription" className="text-xs font-semibold">
                      Store Description
                    </Label>
                    <Textarea
                      id="storeDescription"
                      required
                      rows={4}
                      value={storeDescription}
                      onChange={(e) => setStoreDescription(e.target.value)}
                      placeholder="Describe the digital products you plan to publish (minimum 20 characters)..."
                      className="rounded-xl border-neutral-200 bg-white"
                    />
                    <p className="text-[11px] text-neutral-400">
                      {storeDescription.trim().length}/20 characters minimum
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="phone" className="text-xs font-semibold">
                        Phone (Optional)
                      </Label>
                      <Input
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555 0100"
                        className="h-10 rounded-xl border-neutral-200 bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="website" className="text-xs font-semibold">
                        Portfolio / Website (Optional)
                      </Label>
                      <Input
                        id="website"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://yourportfolio.com"
                        className="h-10 rounded-xl border-neutral-200 bg-white"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={submitMutation.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#ed6507] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#d95804] disabled:opacity-50"
                  >
                    {submitMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>
                      {application?.status === "rejected"
                        ? "Re-submit Application"
                        : "Submit Application"}
                    </span>
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardShell>
  );
}
