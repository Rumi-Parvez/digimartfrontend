"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { NotificationsView } from "@/components/dashboard/notifications-view";

export default function AdminNotificationsPage() {
  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Notifications"
      subtitle="System alerts and moderation updates"
    >
      <NotificationsView />
    </DashboardShell>
  );
}
