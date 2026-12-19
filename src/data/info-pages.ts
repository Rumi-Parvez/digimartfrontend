import type { DocSection, SidebarLinkItem } from "@/components/shared/info-doc-layout";

export interface InfoPageConfig {
  breadcrumbLabel: string;
  title: string;
  intro: string;
  lastUpdated?: string;
  copyEmail?: string;
  sections: DocSection[];
}

export const LEGAL_SIDEBAR: SidebarLinkItem[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cookie Policy", href: "/cookies" },
  { label: "License Information", href: "/licenses" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Copyright Policy", href: "/copyright" },
];

export const COMPANY_SIDEBAR: SidebarLinkItem[] = [
  { label: "About Us", href: "/about" },
  { label: "Platform Features", href: "/features" },
  { label: "Careers", href: "/careers" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Press & Media", href: "/press" },
  { label: "Contact", href: "/contact" },
];

export const RESOURCES_SIDEBAR: SidebarLinkItem[] = [
  { label: "Blog", href: "/blog" },
  { label: "Help Center", href: "/help" },
  { label: "FAQs", href: "/faq" },
  { label: "Buyer Guide", href: "/buyer-guide" },
  { label: "Seller Guide", href: "/seller-guide" },
  { label: "Support", href: "/contact" },
];

export const USE_CASES_SIDEBAR: SidebarLinkItem[] = [
  { label: "For Developers", href: "/use-cases/developers" },
  { label: "For Designers", href: "/use-cases/designers" },
  { label: "For Startups", href: "/use-cases/startups" },
  { label: "For Businesses", href: "/use-cases/businesses" },
  { label: "For Agencies", href: "/use-cases/agencies" },
  { label: "For Creators", href: "/use-cases/creators" },
];

export const LEGAL_PAGES: Record<string, InfoPageConfig> = {
  "/privacy-policy": {
    breadcrumbLabel: "Privacy Policy",
    title: "Privacy Policy",
    intro:
      "Your use of and access to DigiMart are subject to the following privacy practices; if you do not agree with how we handle account and order data, please discontinue use of the service.",
    copyEmail: "privacy@digimart.com",
    sections: [
      {
        heading: "1. Introduction",
        paragraphs: [
          "In the following policy, we explain how DigiMart collects, stores, and protects personal data when you browse our digital marketplace, create an account, or publish digital products.",
        ],
        bullets: [
          "Marketplace platform & web application (digimart.app)",
          "Authenticated buyer, seller, and administrator workspaces",
        ],
        subsections: [
          {
            heading: "1.1. Account & Authentication Data",
            paragraphs: [
              "We process your name, email address, optional profile avatar, phone number, bio, and session metadata via Better Auth so you can sign in securely using email/password, Google, or GitHub.",
            ],
          },
          {
            heading: "1.2. Order & Download Records",
            paragraphs: [
              "When you place an order, DigiMart stores transaction references, itemized purchase records, and download access counts so buyers can retrieve licensed assets reliably.",
            ],
          },
        ],
      },
      {
        heading: "2. Data Security & Access Control",
        paragraphs: [
          "Digital product packages are stored in private storage and delivered only through short-lived signed URLs for verified paid orders. Administrative access is strictly role-gated and audited.",
        ],
      },
      {
        heading: "3. Your Rights",
        paragraphs: [
          "You may update your profile details directly from your dashboard at any time or contact privacy@digimart.com for account data requests.",
        ],
      },
    ],
  },
  "/terms": {
    breadcrumbLabel: "Terms of Service",
    title: "Terms of Service",
    intro:
      "These Terms of Service govern your access to and use of DigiMart as a visitor, buyer, creator/seller, or administrator.",
    sections: [
      {
        heading: "1. Account Roles & Eligibility",
        paragraphs: [
          "New accounts can register directly as a Buyer or Seller (administrator accounts are never self-selected). Buyers may also apply to become verified Sellers later through the Creator Application workflow; those promotions require administrator review.",
        ],
        bullets: [
          "You must provide accurate registration details and keep session credentials confidential.",
          "Administrators reserve the right to suspend accounts that violate platform integrity or copyright rules.",
        ],
      },
      {
        heading: "2. Marketplace Listings & Moderation",
        paragraphs: [
          "Every product submitted by a Seller starts in pending status and must pass moderation before appearing in the public catalog. Material edits to an approved product re-enter the moderation queue.",
        ],
      },
      {
        heading: "3. Pricing, Commission & Orders",
        paragraphs: [
          "All prices are calculated and verified server-side. DigiMart applies a transparent 10% platform commission on verified paid sales, with 90% credited to the Seller.",
        ],
      },
    ],
  },
  "/cookies": {
    breadcrumbLabel: "Cookie Policy",
    title: "Cookie Policy",
    intro:
      "DigiMart uses strictly necessary session cookies to keep you signed in and maintain your workspace security.",
    sections: [
      {
        heading: "1. Essential Authentication Cookies",
        paragraphs: [
          "Better Auth issues an HMAC-signed HTTP cookie (better-auth.session_token) when you sign in. Both the Next.js frontend and Express API verify this cookie against our database.",
        ],
        bullets: [
          "better-auth.session_token — preserves your authenticated session across page reloads.",
          "No third-party advertising or cross-site tracking cookies are placed by DigiMart.",
        ],
      },
      {
        heading: "2. Managing Cookies",
        paragraphs: [
          "You can clear cookies via your browser settings or sign out from your account menu, which immediately revokes the active session in our database.",
        ],
      },
    ],
  },
  "/licenses": {
    breadcrumbLabel: "License Information",
    title: "License Information",
    intro:
      "Understand how digital assets purchased on DigiMart can be used across personal, startup, and commercial client projects.",
    sections: [
      {
        heading: "1. Standard Commercial License",
        paragraphs: [
          "Unless stated otherwise in the product description, every paid purchase on DigiMart grants you a non-exclusive, worldwide license to use the asset in personal or commercial projects.",
        ],
        bullets: [
          "Permitted: Integrating templates, UI kits, code, and icons into client websites or SaaS products.",
          "Restricted: Redistributing, reselling, or repackaging the raw digital source file as a competing stock asset.",
        ],
      },
      {
        heading: "2. Ownership & Intellectual Property",
        paragraphs: [
          "Creators retain full copyright to their original digital works. Purchasing an asset grants usage rights rather than transferring ownership of the underlying source IP.",
        ],
      },
    ],
  },
  "/refund-policy": {
    breadcrumbLabel: "Refund Policy",
    title: "Refund Policy",
    intro:
      "Because digital assets are intangible and immediately downloadable once paid, refunds follow clear eligibility rules.",
    sections: [
      {
        heading: "1. Pending Orders",
        paragraphs: [
          "Unpaid pending orders can be cancelled at any time from your Buyer Purchases dashboard with zero charges.",
        ],
      },
      {
        heading: "2. Eligible Refund Cases",
        paragraphs: [
          "Refund requests for verified paid orders are reviewed by support within 7 days of purchase under the following conditions:",
        ],
        bullets: [
          "The downloaded archive is corrupted or missing files advertised in the product description.",
          "The product is materially misrepresented compared to its preview and documentation.",
          "Duplicate accidental purchase of the exact same digital asset.",
        ],
      },
    ],
  },
  "/copyright": {
    breadcrumbLabel: "Copyright Policy",
    title: "Copyright & DMCA Policy",
    intro:
      "DigiMart respects intellectual property rights and removes unauthorized or infringing digital listings promptly.",
    copyEmail: "legal@digimart.com",
    sections: [
      {
        heading: "1. Creator Originality Warranty",
        paragraphs: [
          "By submitting a digital product to DigiMart, sellers warrant that they own all rights or hold valid redistribution permissions for every included asset, font, and line of code.",
        ],
      },
      {
        heading: "2. Filing a Takedown Notice",
        paragraphs: [
          "If you believe a listing infringes your copyright, send a detailed notice to legal@digimart.com including the product URL/slug, proof of ownership, and your contact information.",
        ],
      },
    ],
  },
};

export const COMPANY_PAGES: Record<string, InfoPageConfig> = {
  "/about": {
    breadcrumbLabel: "About Us",
    title: "About DigiMart",
    intro:
      "DigiMart is a modern multi-vendor digital asset marketplace built for independent creators, developers, and product teams.",
    sections: [
      {
        id: "mission",
        heading: "1. Our Mission",
        paragraphs: [
          "Our mission is to make buying and selling high-craft digital assets—UI kits, website templates, source code, graphics, fonts, and guides—simple, transparent, and trustworthy.",
        ],
        bullets: [
          "Pure, distraction-free marketplace UX focused on product quality.",
          "Fair 90% creator revenue share with real-time earnings visibility.",
          "Strict human moderation so buyers receive dependable, production-ready files.",
        ],
      },
      {
        heading: "2. Built with Security First",
        paragraphs: [
          "Every user account, order calculation, and private asset download is verified server-side. Digital product packages are never exposed publicly and require verified order ownership.",
        ],
      },
    ],
  },
  "/features": {
    breadcrumbLabel: "Platform Features",
    title: "Platform Features",
    intro:
      "Explore the core capabilities powering buyers, creators, and platform administrators on DigiMart.",
    sections: [
      {
        heading: "1. Discovery & Filtering",
        paragraphs: [
          "Buyers can filter approved digital products by category, file format, price range, minimum rating, and sort order with instant URL state synchronization.",
        ],
      },
      {
        heading: "2. Role-Based Dashboards",
        bullets: [
          "Buyer Workspace: Track orders, access verified signed downloads, manage saved wishlist items, and write verified purchase reviews.",
          "Seller Workspace: Submit listings, monitor monthly earnings and unit sales charts, and track customer reviews.",
          "Admin Workspace: Full platform control over users, role assignments, product moderation, seller applications, orders, payments, and activity logs.",
        ],
      },
    ],
  },
  "/careers": {
    breadcrumbLabel: "Careers",
    title: "Careers at DigiMart",
    intro:
      "Join a focused product engineering and creator-operations team shaping the future of digital commerce.",
    copyEmail: "careers@digimart.com",
    sections: [
      {
        heading: "1. How We Work",
        paragraphs: [
          "We value clarity, craft, and ownership. Our engineering team builds full-stack TypeScript, Next.js, Express, and MongoDB systems with an emphasis on reliability and speed.",
        ],
      },
      {
        heading: "2. Open Areas",
        bullets: [
          "Full-Stack TypeScript & Next.js Engineering",
          "Marketplace Trust, Safety & Content Moderation",
          "Creator Partnerships & Developer Relations",
        ],
      },
    ],
  },
  "/partnerships": {
    breadcrumbLabel: "Partnerships",
    title: "Partnerships",
    intro:
      "Collaborate with DigiMart to bring curated template bundles, developer tooling, and design systems to global builders.",
    copyEmail: "partners@digimart.com",
    sections: [
      {
        heading: "1. Studio & Community Collaborations",
        paragraphs: [
          "Design agencies, open-source maintainers, and bootcamps partner with DigiMart to distribute verified templates and educational packs.",
        ],
      },
      {
        heading: "2. Partner Benefits",
        bullets: [
          "Featured creator storefront placement across DigiMart discovery pages.",
          "Dedicated onboarding and priority catalog moderation.",
        ],
      },
    ],
  },
  "/press": {
    breadcrumbLabel: "Press & Media",
    title: "Press & Media",
    intro:
      "Official DigiMart brand guidelines, press contacts, and platform overview for journalists and publications.",
    copyEmail: "press@digimart.com",
    sections: [
      {
        heading: "1. Brand Identity",
        paragraphs: [
          "DigiMart uses a crisp white canvas (#ffffff), high-contrast typography (#0a0a0a), and a single brand accent (#ed6507). Please use the official DigiMart wordmark without altering proportions or colors.",
        ],
      },
      {
        heading: "2. Media Inquiries",
        paragraphs: [
          "For interviews, founder commentary, or platform metrics, reach out directly to press@digimart.com.",
        ],
      },
    ],
  },
};

export const RESOURCE_PAGES: Record<string, InfoPageConfig> = {
  "/help": {
    breadcrumbLabel: "Help Center",
    title: "Help Center",
    intro:
      "Quick answers and step-by-step guidance for navigating DigiMart as a buyer or creator.",
    copyEmail: "support@digimart.com",
    sections: [
      {
        heading: "1. Getting Started",
        bullets: [
          "Create an account with Email/Password, Google, or GitHub on the Sign Up page.",
          "Use the top Search bar or Explore page to filter products by category, format, and price.",
          "Visit your Dashboard anytime to inspect orders, downloads, saved items, or profile settings.",
        ],
      },
      {
        heading: "2. Account & Role Upgrades",
        paragraphs: [
          "Want to sell digital assets? You can register directly as a Seller, or open your Buyer Dashboard and submit the Become a Seller application. An administrator will review your store request promptly.",
        ],
      },
    ],
  },
  "/buyer-guide": {
    breadcrumbLabel: "Buyer Guide",
    title: "Buyer Guide",
    intro:
      "Everything you need to know about discovering, purchasing, downloading, and reviewing digital products on DigiMart.",
    sections: [
      {
        heading: "1. Finding the Right Asset",
        paragraphs: [
          "Filter by category, file format (ZIP, FIG, PDF, MP4, etc.), price range, and buyer rating on the Explore Products page. Every listing shown publicly has passed admin review.",
        ],
      },
      {
        heading: "2. Orders & Secure Downloads",
        paragraphs: [
          "Once an order is verified as paid, all purchased assets appear in your Buyer Downloads library with instant time-limited signed download links.",
        ],
      },
      {
        heading: "3. Verified Reviews",
        paragraphs: [
          "Only verified buyers with a paid order can submit a rating and review on a product, keeping feedback authentic and reliable.",
        ],
      },
    ],
  },
  "/seller-guide": {
    breadcrumbLabel: "Seller Guide",
    title: "Seller Guide",
    intro:
      "Best practices for preparing, pricing, and publishing high-converting digital assets on DigiMart.",
    sections: [
      {
        heading: "1. Creating Your Creator Account",
        bullets: [
          "Sign up directly as a Seller during registration to open your seller workspace immediately.",
          "Already registered as a buyer? Apply through the Become a Seller page — your buyer profile details are pre-filled for admin review.",
        ],
      },
      {
        heading: "2. Preparing Your Package",
        bullets: [
          "Bundle clean, well-documented files in standard archives (ZIP, FIG, PDF, etc.).",
          "Upload crisp preview images and write a clear short and full description.",
          "Set a fair regular price and optional discount price lower than the regular price.",
        ],
      },
      {
        heading: "3. Moderation & Earnings",
        paragraphs: [
          "New products start in pending status until approved by an admin. Creators earn 90% of every verified paid sale, tracked live in the Seller Earnings dashboard.",
        ],
      },
    ],
  },
};

export const USE_CASE_PAGES: Record<string, InfoPageConfig> = {
  developers: {
    breadcrumbLabel: "For Developers",
    title: "DigiMart for Developers",
    intro:
      "Ship applications faster with production-ready full-stack boilerplates, APIs, UI components, and technical guides.",
    sections: [
      {
        heading: "1. Production Code & Boilerplates",
        paragraphs: [
          "Browse clean TypeScript, Next.js, Node.js, and mobile starter kits authored by experienced engineers and vetted by platform moderators.",
        ],
        bullets: [
          "Filter directly by Source Code category and ZIP archives.",
          "Inspect file types, ratings, and creator storefronts before creating an order.",
        ],
      },
    ],
  },
  designers: {
    breadcrumbLabel: "For Designers",
    title: "DigiMart for Designers",
    intro:
      "Accelerate client and product design workflows with structured Figma UI kits, icon sets, fonts, and illustration packs.",
    sections: [
      {
        heading: "1. Curated Design Systems",
        paragraphs: [
          "Discover auto-layout Figma kits, typography families, and vector icon libraries ready for immediate integration.",
        ],
      },
    ],
  },
  startups: {
    breadcrumbLabel: "For Startups",
    title: "DigiMart for Startups",
    intro:
      "Launch MVPs, landing pages, and investor pitch decks in days instead of weeks.",
    sections: [
      {
        heading: "1. Launch-Ready Kits",
        paragraphs: [
          "Combine Website Templates, Presentation Templates, and Marketing Assets to get to market quickly without sacrificing visual polish.",
        ],
      },
    ],
  },
  businesses: {
    breadcrumbLabel: "For Businesses",
    title: "DigiMart for Businesses",
    intro:
      "Equip internal teams with commercial-ready templates, documentation guides, and presentation decks.",
    sections: [
      {
        heading: "1. Reliable Digital Licensing",
        paragraphs: [
          "Every purchase includes clear commercial licensing terms and centralized order history inside your DigiMart workspace.",
        ],
      },
    ],
  },
  agencies: {
    breadcrumbLabel: "For Agencies",
    title: "DigiMart for Agencies",
    intro:
      "Deliver client projects on tighter timelines using reusable web templates, UI systems, and brand graphics.",
    sections: [
      {
        heading: "1. Built for Client Delivery",
        paragraphs: [
          "Bookmark reusable assets to your Saved library and download verified files anytime from your account.",
        ],
      },
    ],
  },
  creators: {
    breadcrumbLabel: "For Creators",
    title: "DigiMart for Creators",
    intro:
      "Turn your templates, code, audio, video, and e-books into a sustainable digital storefront with a 90% revenue share.",
    sections: [
      {
        heading: "1. Creator-First Economics",
        paragraphs: [
          "Keep 90% of every verified sale while DigiMart handles private file delivery, buyer reviews, and monthly revenue analytics.",
        ],
      },
    ],
  },
};
