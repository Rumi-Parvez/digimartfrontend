"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import registerCharacter from "@/assets/digimartcherecter/cutelove.png";
import { AuthShell } from "@/components/auth/auth-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/lib/auth-client";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Please enter a valid email address"),
  image: z
    .union([
      z.string().trim().url("Please enter a valid image URL").max(600),
      z.literal(""),
    ])
    .optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Password must include a lowercase letter")
    .regex(/[A-Z]/, "Password must include an uppercase letter"),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match",
});

type RegisterValues = z.infer<typeof registerSchema>;

function getSafeRedirect(target: string | null): string | null {
  if (!target) return null;
  if (
    target.startsWith("/") &&
    !target.startsWith("//") &&
    target !== "/dashboard" &&
    !target.startsWith("/dashboard/")
  ) {
    return target;
  }
  return null;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const redirectParam = getSafeRedirect(searchParams.get("redirect"));
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      image: "",
      password: "",
      confirmPassword: "",
    },
  });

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
        image: values.image || undefined,
      });
      if (res.error) {
        toast.error(res.error.message || "Could not create account");
        setBusy(false);
        return;
      }

      // Better Auth always creates new accounts with the Buyer role. Selling is
      // unlocked only through the Become a Seller application and admin approval.
      toast.success("Account created! Welcome to DigiMart.");
      await clearAuthCache();
      router.replace(redirectParam || "/");
      router.refresh();
    } catch {
      setBusy(false);
      toast.error("Registration failed. Please try again.");
    }
  };

  return (
    <AuthShell
      title="Get Started Now"
      subtitle="Create your DigiMart account to discover and download digital assets."
      characterImage={registerCharacter}
      disableAutoRedirect={busy}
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
          <Label htmlFor="image" className="text-xs font-semibold text-neutral-800">
            Profile photo URL <span className="font-normal text-neutral-400">(optional)</span>
          </Label>
          <Input
            id="image"
            type="url"
            autoComplete="url"
            placeholder="https://example.com/your-photo.jpg"
            className="h-11 rounded-xl border-neutral-200 bg-white text-sm text-black placeholder:text-neutral-400 focus-visible:ring-[#ed6507]"
            {...register("image")}
          />
          {errors.image && (
            <p className="text-xs font-medium text-red-600">{errors.image.message}</p>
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
              placeholder="8+ characters, uppercase and lowercase"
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

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword" className="text-xs font-semibold text-neutral-800">
            Confirm password
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            className="h-11 rounded-xl border-neutral-200 bg-white text-sm text-black placeholder:text-neutral-400 focus-visible:ring-[#ed6507]"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="text-xs font-medium text-red-600">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <p className="rounded-xl border border-[#ed6507]/20 bg-[#ed6507]/5 px-3.5 py-2.5 text-[11px] leading-relaxed text-neutral-600">
          Every new account starts as a{" "}
          <span className="font-semibold text-black">Buyer</span>. Want to sell?
          Apply anytime from your buyer dashboard through{" "}
          <Link href="/become-seller" className="font-semibold text-[#ed6507] hover:underline">
            Become a Seller
          </Link>
          .
        </p>

        <button
          type="submit"
          disabled={busy}
          className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{busy ? "Creating account..." : "Create Account"}</span>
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
