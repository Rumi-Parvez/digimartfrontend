"use client";

import { useQuery } from "@tanstack/react-query";
import { api, ApiResponse } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

export type UserRole = "buyer" | "seller" | "admin";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  blocked: boolean;
  phone?: string | null;
  bio?: string | null;
  storeName?: string | null;
  storeDescription?: string | null;
  sellerVerified?: boolean;
  sellerVerificationStatus?: string | null;
  followingCount?: number;
  createdAt?: string;
}

export interface SessionCounts {
  unreadNotifications: number;
  cart: number;
  wishlist: number;
}

interface AuthMePayload {
  user: AppUser;
  counts: SessionCounts;
}

export function useCurrentUser() {
  const { data: session, isPending: sessionPending } = useSession();

  const isAuthenticated = Boolean(session?.user);

  const meQuery = useQuery({
    queryKey: ["auth", "me", session?.user?.id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<AuthMePayload>>("/auth/me");
      return res.data.data;
    },
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
    retry: false,
  });

  const user: AppUser | null = meQuery.data?.user ?? (session?.user
    ? {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
        role: ((session.user as { role?: string }).role as UserRole) || "buyer",
        blocked: Boolean((session.user as { blocked?: boolean }).blocked),
      }
    : null);

  const role: UserRole = user?.role || "buyer";

  return {
    session,
    user,
    counts: meQuery.data?.counts ?? { unreadNotifications: 0, cart: 0, wishlist: 0 },
    role,
    isAuthenticated,
    isLoading: sessionPending || (isAuthenticated && meQuery.isLoading),
    isError: meQuery.isError,
    refetch: meQuery.refetch,
  };
}
