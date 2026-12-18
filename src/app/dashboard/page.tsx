"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function DashboardRootPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, role } = useCurrentUser();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/login?redirect=/dashboard");
      return;
    }
    router.replace(`/dashboard/${role}`);
  }, [isAuthenticated, isLoading, role, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-neutral-200 border-t-[#ed6507]" />
        <p className="text-xs font-medium text-neutral-500">
          Routing to your dashboard...
        </p>
      </div>
    </div>
  );
}
