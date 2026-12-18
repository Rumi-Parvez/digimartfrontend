"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { NotificationsView } from "@/components/dashboard/notifications-view";

export default function SellerNotificationsPage() {
  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Notifications"
      subtitle="Sales alerts and product review updates"
    >
      <NotificationsView />
    </DashboardShell>
  );
}
