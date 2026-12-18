"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BlogsManager } from "@/components/dashboard/blogs-manager";

export default function AdminBlogsPage() {
  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Blog Management"
      subtitle="Full admin control over all creator and platform SEO articles"
    >
      <BlogsManager isAdmin />
    </DashboardShell>
  );
}
