"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ProfilePanel } from "@/components/dashboard/profile-panel";

export default function SellerProfilePage() {
  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Seller Profile"
      subtitle="Manage your creator profile and contact details"
    >
      <ProfilePanel />
    </DashboardShell>
  );
}
