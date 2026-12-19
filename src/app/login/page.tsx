"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import loginCharacter from "@/assets/digimartcherecter/cute.png";
import { AuthShell } from "@/components/auth/auth-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth-client";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRedirect = searchParams.get("redirect");
  const redirectTarget =
    requestedRedirect?.startsWith("/") &&
    !requestedRedirect.startsWith("//") &&
    requestedRedirect !== "/dashboard" &&
    !requestedRedirect.startsWith("/dashboard/")
      ? requestedRedirect
      : "/";
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    try {
      const res = await signIn.email({
        email: values.email,
        password: values.password,
      });
      if (res.error) {
        toast.error(res.error.message || "Invalid email or password");
        return;
      }
      toast.success("Welcome back to DigiMart");
      router.push(redirectTarget);
      router.refresh();
    } catch {
      toast.error("Sign in failed. Please try again.");
    }
  };

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Sign in to access your DigiMart account and dashboard."
      characterImage={loginCharacter}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
              autoComplete="current-password"
              placeholder="Enter your password"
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
          disabled={isSubmitting}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{isSubmitting ? "Signing in..." : "Sign In"}</span>
        </button>

        <p className="pt-2 text-center text-sm text-neutral-600">
          Don&apos;t have an account?{" "}
          <Link
            href={
              redirectTarget !== "/"
                ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
                : "/register"
            }
            className="font-semibold text-[#ed6507] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <Loader2 className="h-6 w-6 animate-spin text-[#ed6507]" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
