"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Award,
  BadgeCheck,
  Banknote,
  Bell,
  Bookmark,
  BookOpen,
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
  Sparkles,
  TicketPercent,
  TrendingUp,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import logoWithText from "@/assets/logos/digimart-logowithtext.png";
import logoIcon from "@/assets/logos/digimartpnglogojust.png";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { AppUser, useCurrentUser, UserRole } from "@/hooks/use-current-user";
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
    { label: "Darwin AI", href: "/chat", icon: Sparkles },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Products", href: "/dashboard/admin/products", icon: Package },
    { label: "Seller Apps", href: "/dashboard/admin/seller-applications", icon: FileCheck2 },
    { label: "Verifications", href: "/dashboard/admin/verifications", icon: BadgeCheck },
    { label: "Coupons", href: "/dashboard/admin/coupons", icon: TicketPercent },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Withdrawals", href: "/dashboard/admin/withdrawals", icon: Banknote },
    { label: "Blogs", href: "/dashboard/admin/blogs", icon: BookOpen },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: MessageSquare },
    { label: "Activity", href: "/dashboard/admin/activity", icon: Activity },
    { label: "Saved", href: "/dashboard/buyer/saved", icon: Bookmark },
    { label: "Notifications", href: "/dashboard/admin/notifications", icon: Bell },
    { label: "Profile", href: "/dashboard/admin/profile", icon: UserIcon },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "Darwin AI", href: "/chat", icon: Sparkles },
    { label: "My Products", href: "/dashboard/seller/products", icon: Package },
    { label: "Verification", href: "/dashboard/seller/verification", icon: BadgeCheck },
    { label: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: DollarSign },
    { label: "Blogs", href: "/dashboard/seller/blogs", icon: BookOpen },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: MessageSquare },
    { label: "Saved", href: "/dashboard/buyer/saved", icon: Bookmark },
    { label: "Notifications", href: "/dashboard/seller/notifications", icon: Bell },
    { label: "Profile", href: "/dashboard/seller/profile", icon: UserIcon },
  ],
  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
    { label: "Darwin AI", href: "/chat", icon: Sparkles },
    { label: "Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
    { label: "Downloads", href: "/dashboard/buyer/downloads", icon: Download },
    { label: "Saved", href: "/dashboard/buyer/saved", icon: Bookmark },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: MessageSquare },
    { label: "Become a Seller", href: "/dashboard/buyer/apply-seller", icon: Award },
    { label: "Notifications", href: "/dashboard/buyer/notifications", icon: Bell },
    { label: "Profile", href: "/dashboard/buyer/profile", icon: UserIcon },
  ],
};

interface DashboardSidebarProps {
  collapsed: boolean;
  mobile?: boolean;
  user: AppUser;
  role: UserRole;
  navItems: NavItem[];
  pathname: string;
  unreadNotifications: number;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
  onSignOut: () => void | Promise<void>;
}

function DashboardSidebar({
  collapsed,
  mobile = false,
  user,
  role,
  navItems,
  pathname,
  unreadNotifications,
  onCloseMobile,
  onToggleCollapse,
  onSignOut,
}: DashboardSidebarProps) {
  return (
    <div className="flex h-full flex-col justify-between bg-white">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-neutral-200 px-4">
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
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-black"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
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

        {/* User Profile Summary inside Sidebar */}
        <Link
          href={`/dashboard/${role}/profile`}
          onClick={() => mobile && onCloseMobile()}
          className={cn(
            "mx-3 mt-3 flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50/60 p-2.5 transition-colors hover:border-[#ed6507]/40",
            collapsed && !mobile && "justify-center px-1.5",
          )}
        >
          <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-white border border-neutral-200">
            <Image
              src={user.image || defaultAvatar}
              alt={user.name}
              fill
              sizes="32px"
              className="object-cover"
            />
          </div>
          {(!collapsed || mobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-black">{user.name}</p>
              <span className="inline-block rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ed6507]">
                {role}
              </span>
            </div>
          )}
        </Link>

        {/* Scrollable Navigation Links */}
        <nav
          aria-label="Dashboard Navigation"
          className="flex-1 space-y-1 overflow-y-auto p-3"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => mobile && onCloseMobile()}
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
                  unreadNotifications > 0 && (
                    <span
                      className={cn(
                        "ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                        active
                          ? "bg-white text-[#ed6507]"
                          : "bg-[#ed6507]/10 text-[#ed6507]",
                      )}
                    >
                      {unreadNotifications}
                    </span>
                  )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer Actions */}
      <div className="shrink-0 space-y-1.5 border-t border-neutral-200 p-3">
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
          onClick={onSignOut}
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
}

/** Persistent fixed sidebar layout for all /dashboard/* routes (no top subnav bar). */
export function DashboardLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, counts, role, isAuthenticated, isLoading } = useCurrentUser();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isAuthenticated, isLoading, pathname, router]);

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

  const navItems = ROLE_NAV[role] || [];

  return (
    <div className="min-h-screen w-full bg-white text-[#0a0a0a]">
      {/* Fixed Desktop Sidebar */}
      <aside
        className={cn(
          "hidden border-r border-neutral-200 bg-white transition-all duration-200 lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block",
          collapsed ? "lg:w-[72px]" : "lg:w-64",
        )}
      >
        <DashboardSidebar
          collapsed={collapsed}
          user={user}
          role={role}
          navItems={navItems}
          pathname={pathname}
          unreadNotifications={counts.unreadNotifications}
          onCloseMobile={() => setMobileOpen(false)}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onSignOut={handleSignOut}
        />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/25"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-neutral-200 bg-white">
            <DashboardSidebar
              collapsed={false}
              mobile
              user={user}
              role={role}
              navItems={navItems}
              pathname={pathname}
              unreadNotifications={counts.unreadNotifications}
              onCloseMobile={() => setMobileOpen(false)}
              onToggleCollapse={() => setCollapsed((c) => !c)}
              onSignOut={handleSignOut}
            />
          </aside>
        </div>
      )}

      {/* Floating Mobile Menu Button (no top subnav bar) */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open dashboard menu"
        className="fixed bottom-4 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#ed6507] text-white shadow-lg transition-transform hover:scale-105 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Main Content Area — only children swap on route change */}
      <div
        className={cn(
          "min-h-screen min-w-0 transition-all duration-200",
          collapsed ? "lg:pl-[72px]" : "lg:pl-64",
        )}
      >
        <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

interface DashboardShellProps {
  allowedRoles: UserRole[];
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

/** Per-page role guard and inline page heading inside the persistent dashboard layout. */
export function DashboardShell({
  allowedRoles,
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const { user, role, isLoading } = useCurrentUser();

  useEffect(() => {
    if (isLoading || !user || user.blocked) return;
    if (!allowedRoles.includes(role)) {
      router.replace(`/dashboard/${role}`);
    }
  }, [allowedRoles, isLoading, role, router, user]);

  if (!isLoading && user && !allowedRoles.includes(role)) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-200 pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
            {title}
          </h1>
          <span className="rounded-full bg-[#ed6507]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ed6507]">
            {role}
          </span>
        </div>
        {subtitle && (
          <p className="mt-1 text-xs text-neutral-500 sm:text-sm">{subtitle}</p>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}
