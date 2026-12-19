"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Eye, EyeOff, Loader2, ShoppingBag, Store } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import registerCharacter from "@/assets/digimartcherecter/cutelove.png";
import { AuthShell } from "@/components/auth/auth-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type AccountRole = "buyer" | "seller";

const ROLE_OPTIONS: Array<{
  value: AccountRole;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "buyer",
    label: "Buyer",
    description: "Discover, buy and download digital assets.",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    label: "Seller",
    description: "Open a creator store and start selling.",
    icon: Store,
  },
];

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterValues = z.infer<typeof registerSchema>;

function getSafeRedirect(target: string | null): string | null {
  if (!target) return null;
  if (target.startsWith("/") && !target.startsWith("//")) return target;
  return null;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const redirectParam = getSafeRedirect(searchParams.get("redirect"));
  const [role, setRole] = useState<AccountRole>(() =>
    searchParams.get("role") === "seller" ? "seller" : "buyer",
  );
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const resolveDestination = (activeRole: AccountRole) => {
    const roleHome = `/dashboard/${activeRole}`;
    if (!redirectParam || redirectParam === "/dashboard") return roleHome;
    // Never drop a freshly registered user into another role's workspace.
    if (redirectParam.startsWith("/dashboard/admin")) return roleHome;
    if (redirectParam.startsWith("/dashboard/buyer") && activeRole !== "buyer") return roleHome;
    if (redirectParam.startsWith("/dashboard/seller") && activeRole === "buyer") return roleHome;
    return redirectParam;
  };

  const clearAuthCache = async () => {
    await queryClient.cancelQueries({ queryKey: ["auth", "me"] });
    queryClient.removeQueries({ queryKey: ["auth", "me"] });
  };

  const onSubmit = async (values: RegisterValues) => {
    setBusy(true);
    try {
      const res = await signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      if (res.error) {
        toast.error(res.error.message || "Could not create account");
        setBusy(false);
        return;
      }

      // Better Auth always creates accounts as buyer. A fresh signup that chose
      // Seller activates the seller role through the backend (never admin).
      let activeRole: AccountRole = "buyer";
      if (role === "seller") {
        try {
          const roleRes = await api.post<ApiResponse<{ user: { role: AccountRole } }>>(
            "/auth/select-role",
            { role: "seller" },
          );
          if (roleRes.data.data.user.role !== "seller") {
            throw new Error("Seller access could not be activated.");
          }
          activeRole = "seller";
        } catch (roleError) {
          await clearAuthCache();
          toast.error(
            getErrorMessage(
              roleError,
              "Your account was created as a buyer, but seller access could not be activated. You can apply to become a seller from your buyer dashboard.",
            ),
          );
          router.replace("/dashboard/buyer");
          router.refresh();
          return;
        }
      }

      toast.success(
        activeRole === "seller"
          ? "Seller account created! Welcome to DigiMart."
          : "Buyer account created! Welcome to DigiMart.",
      );
      await clearAuthCache();
      router.replace(resolveDestination(activeRole));
      router.refresh();
    } catch {
      setBusy(false);
      toast.error("Registration failed. Please try again.");
    }
  };

  return (
    <AuthShell
      title="Get Started Now"
      subtitle="Create your DigiMart account to buy or sell digital assets."
      characterImage={registerCharacter}
      disableAutoRedirect={busy}
      socialNotice={
        role === "seller"
          ? "Google and GitHub sign-up creates a buyer account. Choose Seller with email below to open your store right away — or apply later."
          : undefined
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <Label className="text-xs font-semibold text-neutral-800">
              Join as
            </Label>
            <span className="text-[11px] text-neutral-400">Choose one account type</span>
          </div>
          <div
            role="radiogroup"
            aria-label="Account type"
            className="grid grid-cols-2 gap-3"
          >
            {ROLE_OPTIONS.map((option) => {
              const selected = role === option.value;
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setRole(option.value)}
                  className={cn(
                    "group relative rounded-2xl border p-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ed6507]/50",
                    selected
                      ? "border-[#ed6507] bg-[#ed6507]/[0.06] shadow-[0_10px_24px_-16px_rgba(237,101,7,0.7)]"
                      : "border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50",
                  )}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                        selected
                          ? "bg-[#ed6507] text-white"
                          : "bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200/70",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 flex h-4 w-4 items-center justify-center rounded-full border transition-colors",
                        selected
                          ? "border-[#ed6507] bg-[#ed6507] text-white"
                          : "border-neutral-300 bg-white",
                      )}
                    >
                      {selected && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm font-bold text-black">{option.label}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-neutral-500">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] leading-relaxed text-neutral-500">
            {role === "seller"
              ? "You'll get a seller dashboard right away to publish products. Every product is still reviewed by an admin before going live."
              : "Buyer accounts can upgrade anytime by applying from the Become a Seller page."}
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-xs font-semibold text-neutral-800">
            Full name
          </Label>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Alex Morgan"
            className="h-11 rounded-xl border-neutral-200 bg-white text-sm text-black placeholder:text-neutral-400 focus-visible:ring-[#ed6507]"
            {...register("name")}
          />
          {errors.name && (
            <p className="text-xs font-medium text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-semibold text-neutral-800">
            Email address
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className="h-11 rounded-xl border-neutral-200 bg-white text-sm text-black placeholder:text-neutral-400 focus-visible:ring-[#ed6507]"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs font-medium text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-semibold text-neutral-800">
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              className="h-11 rounded-xl border-neutral-200 bg-white pr-10 text-sm text-black placeholder:text-neutral-400 focus-visible:ring-[#ed6507]"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs font-medium text-red-600">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>
            {busy
              ? "Creating account..."
              : role === "seller"
                ? "Create Seller Account"
                : "Create Buyer Account"}
          </span>
        </button>

        <p className="pt-2 text-center text-sm text-neutral-600">
          Already have an account?{" "}
          <Link
            href={
              redirectParam && redirectParam !== "/dashboard"
                ? `/login?redirect=${encodeURIComponent(redirectParam)}`
                : "/login"
            }
            className="font-semibold text-[#ed6507] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <Loader2 className="h-6 w-6 animate-spin text-[#ed6507]" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
