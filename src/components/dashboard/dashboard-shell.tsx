"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Award,
  Bell,
  CreditCard,
  DollarSign,
  Download,
  FileCheck2,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldAlert,
  ShoppingBag,
  TrendingUp,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import logoWithText from "@/assets/logos/digimart-logowithtext.png";
import logoIcon from "@/assets/logos/digimartpnglogojust.png";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { useCurrentUser, UserRole } from "@/hooks/use-current-user";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Products", href: "/dashboard/admin/products", icon: Package },
    { label: "Seller Apps", href: "/dashboard/admin/seller-applications", icon: FileCheck2 },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: MessageSquare },
    { label: "Activity", href: "/dashboard/admin/activity", icon: Activity },
    { label: "Notifications", href: "/dashboard/admin/notifications", icon: Bell },
    { label: "Profile", href: "/dashboard/admin/profile", icon: UserIcon },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "My Products", href: "/dashboard/seller/products", icon: Package },
    { label: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: DollarSign },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: MessageSquare },
    { label: "Notifications", href: "/dashboard/seller/notifications", icon: Bell },
    { label: "Profile", href: "/dashboard/seller/profile", icon: UserIcon },
  ],
  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
    { label: "Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
    { label: "Downloads", href: "/dashboard/buyer/downloads", icon: Download },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: MessageSquare },
    { label: "Become a Seller", href: "/dashboard/buyer/apply-seller", icon: Award },
    { label: "Notifications", href: "/dashboard/buyer/notifications", icon: Bell },
    { label: "Profile", href: "/dashboard/buyer/profile", icon: UserIcon },
  ],
};

interface DashboardShellProps {
  allowedRoles: UserRole[];
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  allowedRoles,
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, counts, role, isAuthenticated, isLoading } = useCurrentUser();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user && !user.blocked && !allowedRoles.includes(role)) {
      router.replace(`/dashboard/${role}`);
    }
  }, [allowedRoles, isAuthenticated, isLoading, pathname, role, router, user]);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-neutral-200 border-t-[#ed6507]" />
          <p className="text-xs font-medium text-neutral-500">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (user.blocked) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white p-4">
        <div className="glass-panel max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-black">Account Suspended</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Your DigiMart account has been blocked by an administrator. Please
            contact support for assistance.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#ed6507]"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(role)) {
    return null;
  }

  const navItems = ROLE_NAV[role] || [];
  const notificationsHref = `/dashboard/${role}/notifications`;

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-4">
          <Link href="/" className="flex items-center gap-2 overflow-hidden">
            {collapsed && !mobile ? (
              <Image
                src={logoIcon}
                alt="DigiMart"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
            ) : (
              <Image
                src={logoWithText}
                alt="DigiMart"
                height={28}
                className="h-7 w-auto object-contain"
              />
            )}
          </Link>
          {mobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-black"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              className="hidden rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-black lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Dashboard Navigation" className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => mobile && setMobileOpen(false)}
                title={collapsed && !mobile ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#ed6507] text-white shadow-xs"
                    : "text-neutral-700 hover:bg-neutral-100 hover:text-black",
                  collapsed && !mobile && "justify-center px-2",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || mobile) && (
                  <span className="truncate">{item.label}</span>
                )}
                {(!collapsed || mobile) &&
                  item.label === "Notifications" &&
                  counts.unreadNotifications > 0 && (
                    <span
                      className={cn(
                        "ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                        active
                          ? "bg-white text-[#ed6507]"
                          : "bg-[#ed6507]/10 text-[#ed6507]",
                      )}
                    >
                      {counts.unreadNotifications}
                    </span>
                  )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer Actions */}
      <div className="border-t border-neutral-200 p-3 space-y-1.5">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black",
            collapsed && !mobile && "justify-center px-2",
          )}
        >
          <Home className="h-4 w-4 shrink-0" />
          {(!collapsed || mobile) && <span>Back to Store</span>}
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50",
            collapsed && !mobile && "justify-center px-2",
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || mobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-white text-[#0a0a0a]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-neutral-200 bg-white transition-all duration-200 lg:block",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-neutral-200 bg-white shadow-xl">
            <SidebarContent mobile />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-bold text-black sm:text-lg">
                  {title}
                </h1>
                <span className="hidden rounded-full bg-[#ed6507]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ed6507] sm:inline-flex">
                  {role}
                </span>
              </div>
              {subtitle && (
                <p className="hidden truncate text-xs text-neutral-500 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href={notificationsHref}
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
            >
              <Bell className="h-4 w-4" />
              {counts.unreadNotifications > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ed6507] px-1 text-[10px] font-bold text-white">
                  {counts.unreadNotifications > 9 ? "9+" : counts.unreadNotifications}
                </span>
              )}
            </Link>

            <Link
              href={`/dashboard/${role}/profile`}
              className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1 pl-1.5 pr-3 transition-colors hover:border-neutral-300"
            >
              <div className="relative h-7 w-7 overflow-hidden rounded-full border border-neutral-200">
                <Image
                  src={user.image || defaultAvatar}
                  alt={user.name}
                  fill
                  sizes="28px"
                  className="object-cover"
                />
              </div>
              <span className="hidden max-w-[120px] truncate text-xs font-semibold text-black sm:inline">
                {user.name}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
