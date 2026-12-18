"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import registerCharacter from "@/assets/digimartcherecter/happyjum.png";
import { AuthShell } from "@/components/auth/auth-shell";
import { signUp } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterValues = z.infer<typeof registerSchema>;

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (values: RegisterValues) => {
    try {
      const res = await signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      if (res.error) {
        toast.error(res.error.message || "Could not create account");
        return;
      }
      toast.success("Account created! Welcome to DigiMart.");
      router.push(redirectTarget);
      router.refresh();
    } catch {
      toast.error("Registration failed. Please try again.");
    }
  };

  return (
    <AuthShell
      title="Get Started Now"
      subtitle="Create your DigiMart account to buy or sell digital assets."
      characterImage={registerCharacter}
      characterBadge="Join DigiMart"
      characterHeading="Start exploring premium digital products today."
      characterCopy="Every new account begins with instant buyer access. Ready to sell? Apply to become a verified creator right from your dashboard."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
          disabled={isSubmitting}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{isSubmitting ? "Creating account..." : "Create Account"}</span>
        </button>

        <p className="pt-2 text-center text-sm text-neutral-600">
          Already have an account?{" "}
          <Link
            href={
              redirectTarget !== "/dashboard"
                ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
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
