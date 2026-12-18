"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ProfilePanel } from "@/components/dashboard/profile-panel";

export default function AdminProfilePage() {
  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Admin Profile"
      subtitle="Manage your personal administrator account details"
    >
      <ProfilePanel />
    </DashboardShell>
  );
}
