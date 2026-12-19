"use client";

import React from "react";
import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { RESOURCES_SIDEBAR } from "@/data/info-pages";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "What role do new accounts receive when signing up?",
    a: "Email/password registration lets you choose Buyer or Seller directly. Google and GitHub sign-ups start with the Buyer role. Admin accounts are never self-selected — they can only be created by seed scripts or promoted by an existing administrator.",
  },
  {
    q: "How do I become a Seller on DigiMart?",
    a: "Choose Seller while registering to open your seller workspace immediately, or if you already have a buyer account, open your Buyer dashboard, go to Become a Seller, and submit your pre-filled store details. Once an administrator approves that application, your account immediately gains Seller access.",
  },
  {
    q: "Why do newly uploaded products start as pending?",
    a: "All seller submissions go through administrator moderation to ensure descriptions, pricing, and digital asset packages meet DigiMart quality standards before appearing in the public catalog.",
  },
  {
    q: "How are digital product downloads secured?",
    a: "Digital packages are stored privately and never served via public URLs. Only verified paid orders can generate time-limited signed download links from the Buyer Downloads dashboard.",
  },
  {
    q: "What is the revenue split for Creators?",
    a: "DigiMart applies a flat 10% platform commission on verified paid sales. Sellers keep 90% net earnings.",
  },
];

export default function FaqPage() {
  return (
    <InfoDocLayout
      breadcrumbLabel="FAQs"
      title="Frequently Asked Questions"
      intro="Common questions about DigiMart accounts, creator onboarding, moderation, and digital asset downloads."
      sidebarLinks={RESOURCES_SIDEBAR}
      activeHref="/faq"
      sections={[
        {
          heading: "1. Platform Overview",
          paragraphs: [
            "Expand any question below for details on how DigiMart operates for buyers, sellers, and administrators.",
          ],
        },
      ]}
      extraContent={
        <Accordion className="space-y-3">
          {FAQS.map((item, idx) => (
            <AccordionItem
              key={idx}
              value={`faq-${idx}`}
              className="rounded-2xl border border-neutral-200 bg-white px-5"
            >
              <AccordionTrigger className="py-4 text-left text-sm font-bold text-black hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-xs leading-relaxed text-neutral-600">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      }
    />
  );
}
