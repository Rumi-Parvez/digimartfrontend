import { DashboardLayoutClient } from "@/components/dashboard/dashboard-shell";

export default function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayoutClient>{children}</DashboardLayoutClient>;
}
