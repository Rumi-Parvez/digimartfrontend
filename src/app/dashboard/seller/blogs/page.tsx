"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BlogsManager } from "@/components/dashboard/blogs-manager";

export default function SellerBlogsPage() {
  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Creator Blog"
      subtitle="Publish SEO-optimized tutorials and shareable articles"
    >
      <BlogsManager />
    </DashboardShell>
  );
}
