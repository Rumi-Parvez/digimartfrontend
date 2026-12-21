"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function ProfileRedirectPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, role } = useCurrentUser();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/login?redirect=/profile");
      return;
    }
    const target =
      role === "admin"
        ? "/dashboard/admin/profile"
        : role === "seller"
          ? "/dashboard/seller/profile"
          : "/dashboard/buyer/profile";
    router.replace(target);
  }, [isAuthenticated, isLoading, role, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-white text-neutral-600">
      <div className="flex items-center gap-2 text-sm">
        <Loader2 className="h-4 w-4 animate-spin text-[#ed6507]" />
        <span>Opening your profile…</span>
      </div>
    </div>
  );
}
