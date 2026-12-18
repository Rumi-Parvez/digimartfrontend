"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import logoWithText from "@/assets/logos/digimart-logowithtext.png";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { useCurrentUser } from "@/hooks/use-current-user";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Marketplace", href: "/#marketplace" },
  { label: "Categories", href: "/#categories" },
  { label: "Creators", href: "/#creators" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, counts, isAuthenticated, role, isLoading } = useCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = `/dashboard/${role}`;

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out successfully");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  return (
    <header className="sticky top-3 z-40 w-full px-3 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Primary Navigation"
          className="glass-nav flex items-center justify-between rounded-full px-3 py-2 sm:px-5 sm:py-2.5"
        >
          {/* Left: Profile Avatar + Brand Logo */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 focus:outline-none"
            >
              <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-white">
                <Image
                  src={user?.image || defaultAvatar}
                  alt={user?.name || "DigiMart"}
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <Image
                src={logoWithText}
                alt="DigiMart"
                height={28}
                className="h-7 w-auto object-contain"
                priority
              />
            </Link>
          </div>

          {/* Center: Clean Navigation Links */}
          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#ed6507]/10 text-[#ed6507]"
                      : "text-neutral-700 hover:bg-neutral-100 hover:text-black",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            {isAuthenticated && (
              <Link
                href={dashboardHref}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  pathname.startsWith("/dashboard")
                    ? "bg-[#ed6507]/10 text-[#ed6507]"
                    : "text-neutral-700 hover:bg-neutral-100 hover:text-black",
                )}
              >
                Dashboard
              </Link>
            )}
          </div>

          {/* Right: Auth / Profile Controls */}
          <div className="flex items-center gap-2">
            {isLoading ? (
              <div className="h-9 w-24 animate-pulse rounded-full bg-neutral-100" />
            ) : isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={`${dashboardHref}?tab=notifications`}
                  aria-label="Notifications"
                  className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507] sm:inline-flex"
                >
                  <Bell className="h-4 w-4" />
                  {counts.unreadNotifications > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ed6507] px-1 text-[10px] font-bold text-white">
                      {counts.unreadNotifications > 9 ? "9+" : counts.unreadNotifications}
                    </span>
                  )}
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1 pl-1.5 pr-3 text-left transition-colors hover:border-neutral-300 focus:outline-none">
                    <div className="relative h-7 w-7 overflow-hidden rounded-full border border-neutral-200 bg-neutral-50">
                      <Image
                        src={user.image || defaultAvatar}
                        alt={user.name}
                        fill
                        sizes="28px"
                        className="object-cover"
                      />
                    </div>
                    <div className="hidden max-w-[110px] truncate text-xs font-semibold text-neutral-900 sm:block">
                      {user.name}
                    </div>
                    <span className="rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#ed6507]">
                      {role}
                    </span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-white">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-0.5">
                        <p className="truncate text-sm font-semibold text-black">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-neutral-500">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => router.push(dashboardHref)}
                      className="cursor-pointer"
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4 text-[#ed6507]" />
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.push(`${dashboardHref}/profile`)}
                      className="cursor-pointer"
                    >
                      <UserIcon className="mr-2 h-4 w-4 text-neutral-600" />
                      <span>Profile Settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="cursor-pointer text-red-600 focus:text-red-600"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-black"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0a0a0a] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[#ed6507]"
                >
                  <span>Get Started</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Glass Panel */}
        {mobileOpen && (
          <div className="glass-panel mt-2 rounded-2xl p-4 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    pathname === item.href
                      ? "bg-[#ed6507]/10 text-[#ed6507]"
                      : "text-neutral-800 hover:bg-neutral-100",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#ed6507] hover:bg-[#ed6507]/10"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-neutral-200 pt-3">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center rounded-xl border border-neutral-200 py-2 text-sm font-semibold text-black"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-[#ed6507] py-2 text-sm font-semibold text-white"
                  >
                    <span>Get Started</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
