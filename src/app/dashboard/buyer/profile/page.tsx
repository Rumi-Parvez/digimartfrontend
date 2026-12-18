"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ProfilePanel } from "@/components/dashboard/profile-panel";

export default function BuyerProfilePage() {
  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="My Profile"
      subtitle="Manage your personal DigiMart account details"
    >
      <ProfilePanel />
    </DashboardShell>
  );
}
