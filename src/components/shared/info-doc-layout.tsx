"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CopyButton } from "@/components/shared/copy-button";
import { cn } from "@/lib/utils";

export interface DocSection {
  id?: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  subsections?: Array<{
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
  }>;
}

export interface SidebarLinkItem {
  label: string;
  href: string;
}

interface InfoDocLayoutProps {
  breadcrumbLabel: string;
  title: string;
  intro: string;
  lastUpdated?: string;
  sections: DocSection[];
  sidebarLinks: SidebarLinkItem[];
  activeHref: string;
  copyEmail?: string;
  extraContent?: React.ReactNode;
}

export function InfoDocLayout({
  breadcrumbLabel,
  title,
  intro,
  lastUpdated = "December 18, 2026",
  sections,
  sidebarLinks,
  activeHref,
  copyEmail,
  extraContent,
}: InfoDocLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        {/* Breadcrumb matching reference layout */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs text-neutral-500"
        >
          <Link href="/" className="transition-colors hover:text-[#ed6507]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-400" />
          <span className="font-semibold text-black">{breadcrumbLabel}</span>
        </nav>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Main Content Column */}
          <article className="space-y-8 lg:col-span-8">
            <header className="space-y-4">
              <h1 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">
                {title}
              </h1>
              <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
                {intro}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                <span className="italic">Last updated: {lastUpdated}</span>
                {copyEmail && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3 py-1 font-medium text-neutral-700">
                    <span>{copyEmail}</span>
                    <CopyButton value={copyEmail} label="Email copied" iconSize={12} />
                  </span>
                )}
              </div>
            </header>

            <div className="space-y-8 border-t border-neutral-100 pt-6">
              {sections.map((section) => (
                <section
                  key={section.heading}
                  id={section.id}
                  className="scroll-mt-24 space-y-3"
                >
                  <h2 className="text-lg font-bold text-black">
                    {section.heading}
                  </h2>

                  {section.paragraphs?.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-sm leading-relaxed text-neutral-700"
                    >
                      {p}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="list-disc space-y-1.5 pl-5 text-sm text-neutral-700">
                      {section.bullets.map((b, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.subsections?.map((sub) => (
                    <div key={sub.heading} className="space-y-2 pt-2">
                      <h3 className="text-sm font-bold text-black">
                        {sub.heading}
                      </h3>
                      {sub.paragraphs?.map((p, idx) => (
                        <p
                          key={idx}
                          className="text-sm leading-relaxed text-neutral-700"
                        >
                          {p}
                        </p>
                      ))}
                      {sub.bullets && sub.bullets.length > 0 && (
                        <ul className="list-disc space-y-1.5 pl-5 text-sm text-neutral-700">
                          {sub.bullets.map((b, idx) => (
                            <li key={idx}>{b}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </section>
              ))}
            </div>

            {extraContent && <div className="pt-2">{extraContent}</div>}
          </article>

          {/* Right Sidebar Navigation matching reference screenshot */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 border-l border-neutral-200 pl-5">
              <ul className="space-y-3 text-sm">
                {sidebarLinks.map((item) => {
                  const isActive = item.href === activeHref;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "-ml-[21px] block border-l-2 py-0.5 pl-5 transition-colors",
                          isActive
                            ? "border-[#ed6507] font-semibold text-[#ed6507]"
                            : "border-transparent text-neutral-700 underline decoration-neutral-300 underline-offset-4 hover:text-[#ed6507]",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
