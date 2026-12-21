"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { useCurrentUser } from "@/hooks/use-current-user";
import { api, getErrorMessage } from "@/lib/api";
import { CopyButton } from "@/components/shared/copy-button";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  bio: z.string().trim().max(500).optional().or(z.literal("")),
  image: z
    .string()
    .trim()
    .url("Must be a valid image URL")
    .optional()
    .or(z.literal("")),
  storeName: z
    .string()
    .trim()
    .max(80, "Store name must be at most 80 characters")
    .refine((v) => v === "" || v.length >= 2, "Store name must be at least 2 characters"),
  storeDescription: z
    .string()
    .trim()
    .max(1000, "Store description must be at most 1000 characters")
    .refine(
      (v) => v === "" || v.length >= 10,
      "Store description must be at least 10 characters",
    ),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function ProfilePanel() {
  const { user, refetch } = useCurrentUser();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
      bio: user?.bio || "",
      image: user?.image || "",
      storeName: user?.storeName || "",
      storeDescription: user?.storeDescription || "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || "",
        phone: user.phone || "",
        bio: user.bio || "",
        image: user.image || "",
        storeName: user.storeName || "",
        storeDescription: user.storeDescription || "",
      });
    }
  }, [user, reset]);

  const mutation = useMutation({
    mutationFn: async (values: ProfileFormValues) => {
      const payload: Record<string, string> = { name: values.name };
      if (values.phone !== undefined) payload.phone = values.phone;
      if (values.bio !== undefined) payload.bio = values.bio;
      if (values.image) payload.image = values.image;
      if (user?.role === "seller") {
        if (values.storeName) payload.storeName = values.storeName;
        if (values.storeDescription) payload.storeDescription = values.storeDescription;
      }
      const res = await api.patch("/users/me", payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Profile updated successfully");
      void refetch();
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to update profile"));
    },
  });

  if (!user) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Identity Card */}
      <div className="glass-panel rounded-2xl p-6 lg:col-span-4">
        <div className="flex flex-col items-center text-center">
          <div className="relative h-24 w-24 overflow-hidden rounded-full bg-neutral-50">
            <Image
              src={user.image || defaultAvatar}
              alt={user.name}
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
          <h2 className="mt-4 text-lg font-bold text-black">{user.name}</h2>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
            <span className="truncate max-w-[200px]">{user.email}</span>
            <CopyButton value={user.email} label="Email copied" />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <StatusBadge status={user.role} />
            {user.role === "seller" && user.sellerVerified && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                Verified Seller
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-neutral-200 pt-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">User ID</span>
            <div className="flex items-center gap-1 font-mono text-neutral-800">
              <span>{user.id.slice(0, 10)}...</span>
              <CopyButton value={user.id} label="User ID copied" />
            </div>
          </div>
          {user.storeName && (
            <div className="flex items-center justify-between">
              <span className="text-neutral-500">Store Name</span>
              <span className="font-semibold text-black">{user.storeName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right: Inline Edit Form */}
      <div className="glass-panel rounded-2xl p-6 lg:col-span-8">
        <div className="mb-5 border-b border-neutral-200 pb-4">
          <h3 className="text-base font-bold text-black">Account Details</h3>
          <p className="text-xs text-neutral-500">
            Update your personal information inline. Role and email are managed by the system.
          </p>
        </div>

        <form
          onSubmit={handleSubmit((v) => mutation.mutate(v))}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name" className="text-xs font-semibold">
                Full Name
              </Label>
              <Input
                id="profile-name"
                className="h-10 rounded-xl border-neutral-200 bg-white"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-phone" className="text-xs font-semibold">
                Phone Number
              </Label>
              <Input
                id="profile-phone"
                placeholder="+1 (555) 000-0000"
                className="h-10 rounded-xl border-neutral-200 bg-white"
                {...register("phone")}
              />
              {errors.phone && (
                <p className="text-xs text-red-600">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-image" className="text-xs font-semibold">
              Avatar Image URL
            </Label>
            <Input
              id="profile-image"
              placeholder="https://..."
              className="h-10 rounded-xl border-neutral-200 bg-white"
              {...register("image")}
            />
            {errors.image && (
              <p className="text-xs text-red-600">{errors.image.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-bio" className="text-xs font-semibold">
              Bio
            </Label>
            <Textarea
              id="profile-bio"
              rows={4}
              placeholder="Tell buyers or creators a little about yourself..."
              className="rounded-xl border-neutral-200 bg-white"
              {...register("bio")}
            />
            {errors.bio && (
              <p className="text-xs text-red-600">{errors.bio.message}</p>
            )}
          </div>

          {user.role === "seller" && (
            <div className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50/50 p-4">
              <div>
                <h4 className="text-sm font-bold text-black">Creator Storefront</h4>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  Shown on your public creator profile and product pages.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-store-name" className="text-xs font-semibold">
                  Store Name
                </Label>
                <Input
                  id="profile-store-name"
                  placeholder="PixelCraft Studio"
                  className="h-10 rounded-xl border-neutral-200 bg-white"
                  {...register("storeName")}
                />
                {errors.storeName && (
                  <p className="text-xs text-red-600">{errors.storeName.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-store-description" className="text-xs font-semibold">
                  Store Description
                </Label>
                <Textarea
                  id="profile-store-description"
                  rows={3}
                  placeholder="Describe the digital products your store offers..."
                  className="rounded-xl border-neutral-200 bg-white"
                  {...register("storeDescription")}
                />
                {errors.storeDescription && (
                  <p className="text-xs text-red-600">{errors.storeDescription.message}</p>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={!isDirty || mutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ed6507] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-50"
            >
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
