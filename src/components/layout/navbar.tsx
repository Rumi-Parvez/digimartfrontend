"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Bell,
  Bookmark,
  ChevronDown,
  GitCompareArrows,
  LayoutDashboard,
  LogOut,
  Menu,

  ShoppingCart,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import logoWithText from "@/assets/logos/digimart-logowithtext.png";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { useCurrentUser } from "@/hooks/use-current-user";
import { api, ApiResponse } from "@/lib/api";
import { useCompare } from "@/lib/compare";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/products" },
  { label: "Creators", href: "/creators" },
  { label: "Verification", href: "/verification" },
  { label: "Blog", href: "/blog" },
  { label: "Become a Seller", href: "/become-seller" },
];

const FALLBACK_CATEGORIES = [
  "Website Templates",
  "UI Kits",
  "Source Code",
  "Graphics & Illustrations",
  "E-books",
  "Presentation Templates",
  "Fonts",
  "Icons",
  "Audio & Music",
  "Video Assets",
  "Marketing Assets",
  "Other",
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, counts, isAuthenticated, role, isLoading } = useCurrentUser();
  const { count: compareCount } = useCompare();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
    setCategoriesOpen(false);
  }

  const categoriesQuery = useQuery({
    queryKey: ["public", "categories"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ categories: string[] }>>("/categories");
      return res.data.data.categories;
    },
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });

  const categories =
    categoriesQuery.data && categoriesQuery.data.length > 0
      ? categoriesQuery.data
      : FALLBACK_CATEGORIES;

  const dashboardHref = `/dashboard/${role}`;
  const savedHref = isAuthenticated
    ? "/dashboard/buyer/saved"
    : `/login?redirect=${encodeURIComponent("/dashboard/buyer/saved")}`;
  const cartHref = isAuthenticated
    ? "/cart"
    : `/login?redirect=${encodeURIComponent("/cart")}`;

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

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

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setCategoriesOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white/95 backdrop-blur-xl">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="relative flex h-[72px] items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center focus:outline-none">
            <Image
              src={logoWithText}
              alt="DigiMart"
              height={32}
              className="h-7 w-auto object-contain sm:h-11"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-0.5 xl:flex"
          >
            {NAV_LINKS.map((item) => {
              const active = isLinkActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-2.5 py-2 text-[13px] font-medium transition-colors 2xl:px-3.5 2xl:text-sm",
                    active
                      ? "bg-[#ed6507]/10 text-[#ed6507]"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-black",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Categories Dropdown */}
            <DropdownMenu open={categoriesOpen} onOpenChange={setCategoriesOpen}>
              <DropdownMenuTrigger
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[13px] font-medium outline-none transition-colors 2xl:px-3.5 2xl:text-sm",
                  categoriesOpen || pathname.startsWith("/categories")
                    ? "bg-[#ed6507]/10 text-[#ed6507]"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-black",
                )}
              >
                Categories
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    categoriesOpen && "rotate-180",
                  )}
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="center"
                sideOffset={12}
                className="w-[420px] rounded-2xl border border-neutral-200 bg-white p-3 shadow-xl"
              >
                <div className="mb-3 flex items-center justify-between px-2">
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900">
                      Explore Categories
                    </h3>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      Find digital products for your next project.
                    </p>
                  </div>

                  <Link
                    href="/categories"
                    onClick={() => setCategoriesOpen(false)}
                    className="text-xs font-semibold text-[#ed6507] hover:underline"
                  >
                    View all
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-1">
                  {categories.map((category) => (
                    <Link
                      key={category}
                      href={`/products?category=${encodeURIComponent(category)}`}
                      onClick={() => setCategoriesOpen(false)}
                      className="rounded-lg px-3 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-[#ed6507]/10 hover:text-[#ed6507]"
                    >
                      {category}
                    </Link>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {isAuthenticated && (
              <Link
                href={dashboardHref}
                className={cn(
                  "rounded-full px-2.5 py-2 text-[13px] font-medium transition-colors 2xl:px-3.5 2xl:text-sm",
                  pathname.startsWith("/dashboard")
                    ? "bg-[#ed6507]/10 text-[#ed6507]"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-black",
                )}
              >
                Dashboard
              </Link>
            )}
          </nav>

        

          {/* Right Side Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/compare"
              aria-label="Compare products"
              title="Compare products"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-[#ed6507]"
            >
              <GitCompareArrows className="h-[18px] w-[18px]" />
              {compareCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ed6507] px-1 text-[10px] font-bold text-white">
                  {compareCount}
                </span>
              )}
            </Link>

            {isLoading ? (
              <div className="h-9 w-9 animate-pulse rounded-full bg-neutral-100 sm:w-28" />
            ) : isAuthenticated && user ? (
              <div className="flex items-center gap-1 sm:gap-1.5">
                {role === "buyer" && (
                  <Link
                    href={cartHref}
                    aria-label="Shopping cart"
                    className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-[#ed6507]"
                  >
                    <ShoppingCart className="h-[18px] w-[18px]" />
                    {counts.cart > 0 && (
                      <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold text-white">
                        {counts.cart > 9 ? "9+" : counts.cart}
                      </span>
                    )}
                  </Link>
                )}

                <Link
                  href={`${dashboardHref}/notifications`}
                  aria-label="Notifications"
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-[#ed6507]"
                >
                  <Bell className="h-[18px] w-[18px]" />
                  {counts.unreadNotifications > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ed6507] px-1 text-[10px] font-bold text-white">
                      {counts.unreadNotifications > 9
                        ? "9+"
                        : counts.unreadNotifications}
                    </span>
                  )}
                </Link>

                <Link
                  href={savedHref}
                  aria-label="Saved products"
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-[#ed6507]"
                >
                  <Bookmark className="h-[18px] w-[18px]" />
                  {counts.wishlist > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ed6507] px-1 text-[10px] font-bold text-white">
                      {counts.wishlist > 9 ? "9+" : counts.wishlist}
                    </span>
                  )}
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label="Open account menu"
                    className="flex items-center gap-2 rounded-full p-1 pr-1.5 text-left transition-colors hover:bg-neutral-100 focus:outline-none"
                  >
                    <span className="relative block h-8 w-8 shrink-0 overflow-hidden rounded-full bg-neutral-100">
                      <Image
                        src={user.image || defaultAvatar}
                        alt={user.name}
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </span>
                    <span className="hidden max-w-[110px] truncate text-xs font-semibold text-neutral-900 2xl:block">
                      {user.name}
                    </span>
                    <span className="hidden rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#ed6507] 2xl:inline-block">
                      {role}
                    </span>
                    <ChevronDown className="hidden h-3.5 w-3.5 text-neutral-500 sm:block" />
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    className="w-60 rounded-xl border border-neutral-200 bg-white shadow-lg"
                  >
                    <div className="px-2 py-2">
                      <div className="flex items-center gap-2.5">
                        <span className="relative block h-9 w-9 shrink-0 overflow-hidden rounded-full bg-neutral-100">
                          <Image
                            src={user.image || defaultAvatar}
                            alt={user.name}
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-black">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-neutral-500">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={() => router.push(dashboardHref)}
                      className="cursor-pointer"
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4 text-[#ed6507]" />
                      Dashboard
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => router.push("/chat")}
                      className="cursor-pointer"
                    >
                      <Sparkles className="mr-2 h-4 w-4 text-[#ed6507]" />
                      Chat with Darwin
                    </DropdownMenuItem>

                    {role === "buyer" && (
                      <DropdownMenuItem
                        onClick={() => router.push("/cart")}
                        className="cursor-pointer"
                      >
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Cart ({counts.cart})
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem
                      onClick={() => router.push("/dashboard/buyer/saved")}
                      className="cursor-pointer"
                    >
                      <Bookmark className="mr-2 h-4 w-4" />
                      Saved Products
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => router.push(`${dashboardHref}/profile`)}
                      className="cursor-pointer"
                    >
                      <UserIcon className="mr-2 h-4 w-4" />
                      Profile Settings
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="cursor-pointer text-red-600 focus:text-red-600"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#ed6507] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
                >
                  Get Started
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-primary-nav"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-800 transition-colors hover:bg-neutral-100 xl:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div
            id="mobile-primary-nav"
            className="border-t border-neutral-100 bg-white pb-4 pt-3 xl:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = isLinkActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className={cn(
                      "rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                      active
                        ? "bg-[#ed6507]/10 text-[#ed6507]"
                        : "text-neutral-700 hover:bg-neutral-100",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <Link
                href="/compare"
                onClick={closeMobileMenu}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                  pathname.startsWith("/compare")
                    ? "bg-[#ed6507]/10 text-[#ed6507]"
                    : "text-neutral-700 hover:bg-neutral-100",
                )}
              >
                <GitCompareArrows className="h-4 w-4" />
                <span>Compare{compareCount > 0 ? ` (${compareCount})` : ""}</span>
              </Link>

              <div>
                <button
                  type="button"
                  onClick={() => setCategoriesOpen((prev) => !prev)}
                  aria-expanded={categoriesOpen}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
                >
                  Categories
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform",
                      categoriesOpen && "rotate-180",
                    )}
                  />
                </button>

                {categoriesOpen && (
                  <div className="mt-1 grid grid-cols-2 gap-1 rounded-xl bg-neutral-50 p-2">
                    <Link
                      href="/categories"
                      onClick={closeMobileMenu}
                      className="col-span-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#ed6507] hover:bg-white"
                    >
                      All Categories
                    </Link>
                    {categories.map((category) => (
                      <Link
                        key={category}
                        href={`/products?category=${encodeURIComponent(category)}`}
                        onClick={closeMobileMenu}
                        className="rounded-lg px-3 py-2 text-xs font-medium text-neutral-600 transition-colors hover:bg-white hover:text-[#ed6507]"
                      >
                        {category}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {isAuthenticated && (
                <Link
                  href={dashboardHref}
                  onClick={closeMobileMenu}
                  className="rounded-xl px-3 py-3 text-sm font-semibold text-[#ed6507] hover:bg-[#ed6507]/10"
                >
                  Go to Dashboard
                </Link>
              )}

              {isAuthenticated ? (
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3">
                  <Link
                    href={savedHref}
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 py-2.5 text-sm font-medium text-neutral-700"
                  >
                    <Bookmark className="h-4 w-4" />
                    Saved
                  </Link>
                  <Link
                    href={`${dashboardHref}/notifications`}
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 py-2.5 text-sm font-medium text-neutral-700"
                  >
                    <Bell className="h-4 w-4" />
                    Notifications
                  </Link>
                </div>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3">
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-black"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-1 rounded-xl bg-[#ed6507] py-2.5 text-sm font-semibold text-white"
                  >
                    Get Started
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
