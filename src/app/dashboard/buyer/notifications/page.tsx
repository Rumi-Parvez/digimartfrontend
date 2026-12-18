"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { NotificationsView } from "@/components/dashboard/notifications-view";

export default function BuyerNotificationsPage() {
  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Notifications"
      subtitle="Order updates and account notifications"
    >
      <NotificationsView />
    </DashboardShell>
  );
}
