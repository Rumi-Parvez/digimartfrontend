"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ProfilePanel } from "@/components/dashboard/profile-panel";
import { VerificationPanel } from "@/components/dashboard/verification-panel";

export default function SellerProfilePage() {
  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Seller Profile"
      subtitle="Manage your creator profile and contact details"
    >
      <div className="space-y-6">
        <ProfilePanel />
        <VerificationPanel />
      </div>
    </DashboardShell>
  );
}
