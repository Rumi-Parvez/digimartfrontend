"use client";

import Link from "next/link";
import { Mail } from "lucide-react";

import logoWithText from "../../assets/logos/digimart-logowithtext.png"
import sslCommerzPaymentsBanner from "../../assets/payments/sslcommerzfullpaymentalldetailsiconsiwth.png";
import stripeLogo from "../../assets/payments/stripelogo.png";

import {
  FaFacebookF,
  FaGithub,
  FaLinkedinIn,
  FaInstagram,
  FaYoutube,
  FaXTwitter,
} from "react-icons/fa6";
import Image from "next/image";

const FOOTER_GROUPS = [
  {
    title: "Product",
    links: [
      { label: "Overview", href: "/" },
      { label: "Explore Products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Features", href: "/features" },
      { label: "Top Creators", href: "/creators" },
      { label: "Seller Verification", href: "/verification" },
      { label: "Become a Seller", href: "/become-seller" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Our Mission", href: "/about#mission" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
      { label: "Partnerships", href: "/partnerships" },
      { label: "Press & Media", href: "/press" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Help Center", href: "/help" },
      { label: "FAQs", href: "/faq" },
      { label: "Buyer Guide", href: "/buyer-guide" },
      { label: "Seller Guide", href: "/seller-guide" },
      { label: "Support", href: "/contact" },
    ],
  },
  {
    title: "Use Cases",
    links: [
      { label: "For Developers", href: "/use-cases/developers" },
      { label: "For Designers", href: "/use-cases/designers" },
      { label: "For Startups", href: "/use-cases/startups" },
      { label: "For Businesses", href: "/use-cases/businesses" },
      { label: "For Agencies", href: "/use-cases/agencies" },
      { label: "For Creators", href: "/use-cases/creators" },
    ],
  },
  {
    title: "Social",
    links: [
      {
        label: "X (Twitter)",
        href: "https://x.com/your-page",
        external: true,
        icon: FaXTwitter,
      },
      {
        label: "LinkedIn",
        href: "https://linkedin.com/company/your-company",
        external: true,
        icon: FaLinkedinIn,
      },
      {
        label: "Facebook",
        href: "https://facebook.com/your-page",
        external: true,
        icon: FaFacebookF,
      },
      {
        label: "Instagram",
        href: "https://instagram.com/your-page",
        external: true,
        icon: FaInstagram,
      },
      {
        label: "GitHub",
        href: "https://github.com/your-organization",
        external: true,
        icon: FaGithub,
      },
      {
        label: "YouTube",
        href: "https://youtube.com/@your-channel",
        external: true,
        icon: FaYoutube,
      },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Cookie Policy", href: "/cookies" },
      { label: "License Information", href: "/licenses" },
      { label: "Refund Policy", href: "/refund-policy" },
      { label: "Copyright Policy", href: "/copyright" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="w-full overflow-hidden border-t border-neutral-200 bg-white text-[#0a0a0a]">

      <div className="w-full px-5 pt-14 sm:px-8 md:pt-16 lg:px-12 xl:px-16">

        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center focus:outline-none">
            <Image
              src={logoWithText}
              alt="DigiMart"
              height={32}
              className="h-7 w-auto object-contain sm:h-18"
              priority
            />
          </Link>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-500">
          Discover, create, and sell premium digital products.
          DigiMart connects independent creators with people
          looking for quality digital assets.
        </p>

        {/* Footer Link Columns */}
        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 border-b border-neutral-200 pb-12 sm:grid-cols-3 lg:grid-cols-6">

          {FOOTER_GROUPS.map((group) => (
            <div key={group.title}>

              <h3 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                {group.title}
              </h3>

              <ul className="space-y-3">

                {group.links.map((link) => {
                  const Icon = "icon" in link ? link.icon : null;

                  return (
                    <li key={link.label}>
                      {"external" in link && link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-2 text-sm text-neutral-700 transition-colors hover:text-[#ed6507]"
                        >
                          {Icon && <Icon className="h-3.5 w-3.5" />}
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-sm text-neutral-700 transition-colors hover:text-[#ed6507]"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}

              </ul>
            </div>
          ))}

        </div>

       

       <div className="hidden md:block">
         {/* Bottom Information */}
        <div className=" flex  justify-between gap-5 py-6 text-xs text-neutral-500 sm:flex-row sm:items-center">

          <p>
            © {new Date().getFullYear()} DigiMart. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-5">

            <a
              href="mailto:support@digimart.com"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#ed6507]"
            >
              <Mail className="h-3.5 w-3.5" />
              support@digimart.com
            </a>

            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-[#ed6507]"
            >
              Privacy Policy
            </Link>

            <Link
              href="/terms"
              className="transition-colors hover:text-[#ed6507]"
            >
              Terms of Service
            </Link>

          </div>
           {/* Payment methods */}
        <div  >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            

            <div className="min-w-0 flex gap-1">
              <span className="flex h-11 w-24 items-center justify-center overflow-hidden ">
                  <Image
                    src={stripeLogo}
                    alt="Stripe"
                    width={400}
                    height={400}
                    className="h-full w-full max-w-none object-contain"
                  />
                </span>
              <div className="overflow-hidden   p-1.5 sm:p-2">
                <Image
                  src={sslCommerzPaymentsBanner}
                  alt="SSLCommerz accepted payment methods: Visa, Mastercard, American Express, Brac Bank, DBBL Nexus, City Touch, Bank Asia, AB, Q-Cash, Fastcash, MTB, iKash, Rocket, Islami Bank, MyCash, t-cash, Nagad, Upay, iPay, Ok wallet and Dmoney — verified by SSLCommerz"
                  width={2647}
                  height={427}
                  sizes="(max-width: 1024px) 20vw, 200px"
                  className="h-auto w-full rounded-xl object-contain"
                />
              </div>
            </div>
          </div>
        </div>
        </div>

       </div>
      </div>

      {/* Oversized Brand Typography */}
      <div className="mt-10 w-full select-none overflow-hidden">
        <h2
          aria-label="DigiMart"
          className="whitespace-nowrap text-center text-[20vw] font-medium uppercase leading-[0.78]  text-[#171717]"
        >
          DIGIMART
        </h2>
      </div>

    </footer>
  );
}
