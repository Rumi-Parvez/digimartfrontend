"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Award, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface MySellerApp {
  id: string;
  storeName: string;
  storeDescription: string;
  phone?: string;
  website?: string;
  status: string;
  rejectionReason?: string | null;
}

export default function ApplySellerPage() {
  const queryClient = useQueryClient();
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["buyer", "seller-application"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<MySellerApp | null>>("/seller-applications/me");
      return res.data.data;
    },
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/seller-applications", {
        storeName,
        storeDescription,
        phone: phone || undefined,
        website: website || undefined,
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success("Seller application submitted!");
      void queryClient.invalidateQueries({ queryKey: ["buyer", "seller-application"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const canApply = !data || data.status === "rejected";

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Become a Seller"
      subtitle="Apply to publish and monetize your digital products on DigiMart"
    >
      <div className="mx-auto max-w-2xl space-y-6">
        {isLoading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-neutral-100" />
        ) : (
          <>
            {data && (
              <div className="glass-panel rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-[#ed6507]" />
                    <h2 className="text-base font-bold text-black">
                      Application Status: {data.storeName}
                    </h2>
                  </div>
                  <StatusBadge status={data.status} />
                </div>
                <p className="text-xs text-neutral-600">{data.storeDescription}</p>
                {data.rejectionReason && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <span className="font-semibold">Feedback: </span>
                    {data.rejectionReason}
                  </div>
                )}
              </div>
            )}

            {canApply && (
              <div className="glass-panel rounded-2xl p-6">
                <h3 className="mb-4 text-base font-bold text-black">
                  {data?.status === "rejected"
                    ? "Re-apply for a Creator Store"
                    : "Creator Store Application"}
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitMutation.mutate();
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Store Name</Label>
                    <Input
                      required
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="PixelCraft Studio"
                      className="h-10 rounded-xl border-neutral-200 bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Store Description</Label>
                    <Textarea
                      required
                      rows={4}
                      value={storeDescription}
                      onChange={(e) => setStoreDescription(e.target.value)}
                      placeholder="Describe the digital products you plan to publish..."
                      className="rounded-xl border-neutral-200 bg-white"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Phone (Optional)</Label>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555 0100"
                        className="h-10 rounded-xl border-neutral-200 bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Portfolio / Website</Label>
                      <Input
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
                    <span>Submit Application</span>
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
