"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image, { StaticImageData } from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import logoWithText from "@/assets/logos/digimart-logowithtext.png";
import { signIn } from "@/lib/auth-client";
import { useCurrentUser } from "@/hooks/use-current-user";

interface AuthShellProps {
  title: string;
  subtitle: string;
  characterImage: StaticImageData;
  characterBadge: string;
  characterHeading: string;
  characterCopy: string;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  characterImage,
  characterBadge,
  characterHeading,
  characterCopy,
  children,
}: AuthShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";
  const { isAuthenticated, isLoading } = useCurrentUser();
  const [socialLoading, setSocialLoading] = useState<"google" | "github" | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(redirectTarget);
    }
  }, [isAuthenticated, isLoading, redirectTarget, router]);

  const handleSocial = async (provider: "google" | "github") => {
    setSocialLoading(provider);
    try {
      const res = await signIn.social({
        provider,
        callbackURL: redirectTarget,
      });
      if (res?.error) {
        toast.error(res.error.message || `Failed to sign in with ${provider}`);
        setSocialLoading(null);
      }
    } catch {
      toast.error(`Unable to connect to ${provider} authentication`);
      setSocialLoading(null);
    }
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#0a0a0a]">
      {/* Minimal Top Bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </Link>
        <Link href="/" className="inline-flex items-center">
          <Image
            src={logoWithText}
            alt="DigiMart"
            height={28}
            className="h-7 w-auto object-contain"
            priority
          />
        </Link>
      </div>

      {/* Main Split Card */}
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 pb-12 pt-4 sm:px-6">
        <div className="glass-panel grid w-full overflow-hidden rounded-3xl border border-neutral-200 bg-white lg:grid-cols-12">
          {/* Left Column: Auth Form */}
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6 lg:p-12">
            <div>
              <div className="mb-7">
                <h1 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
                  {title}
                </h1>
                <p className="mt-1.5 text-sm text-neutral-500">{subtitle}</p>
              </div>

              {/* Social OAuth Buttons */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleSocial("google")}
                  disabled={socialLoading !== null}
                  className="inline-flex h-11 items-center justify-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-50 disabled:opacity-60"
                >
                  {socialLoading === "google" ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#ed6507]" />
                  ) : (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                  )}
                  <span>Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocial("github")}
                  disabled={socialLoading !== null}
                  className="inline-flex h-11 items-center justify-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-50 disabled:opacity-60"
                >
                  {socialLoading === "github" ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#ed6507]" />
                  ) : (
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
                    </svg>
                  )}
                  <span>GitHub</span>
                </button>
              </div>

              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-neutral-200" />
                <span className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                  or continue with email
                </span>
                <div className="h-px flex-1 bg-neutral-200" />
              </div>

              {children}
            </div>

            <p className="mt-8 text-xs text-neutral-400">
              © {new Date().getFullYear()} DigiMart. All rights reserved.
            </p>
          </div>

          {/* Right Column: DigiMart Character Showcase (Pure White + Crisp Border) */}
          <div className="hidden flex-col justify-between border-l border-neutral-200 bg-white p-10 lg:col-span-6 lg:flex">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ed6507]/30 bg-[#ed6507]/10 px-3 py-1 text-xs font-semibold text-[#ed6507]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {characterBadge}
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-black">
                {characterHeading}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-neutral-600">
                {characterCopy}
              </p>
            </div>

            <div className="my-6 flex flex-1 items-center justify-center">
              <div className="glass-panel relative flex h-80 w-full max-w-sm items-center justify-center rounded-3xl border border-neutral-200 bg-white p-6">
                <Image
                  src={characterImage}
                  alt="DigiMart Character"
                  width={320}
                  height={320}
                  className="h-64 w-auto object-contain"
                  priority
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-neutral-200 pt-6 text-center">
              <div>
                <p className="text-sm font-bold text-black">Role-Based</p>
                <p className="text-xs text-neutral-500">Buyer, Seller, Admin</p>
              </div>
              <div>
                <p className="text-sm font-bold text-black">Better Auth</p>
                <p className="text-xs text-neutral-500">Encrypted Sessions</p>
              </div>
              <div>
                <p className="text-sm font-bold text-[#ed6507]">DigiMart</p>
                <p className="text-xs text-neutral-500">Global Marketplace</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
