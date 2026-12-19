import type { LucideIcon } from "lucide-react";
import {
  Download,
  FileCheck,
  FileText,
  LayoutGrid,
  Package,
  Receipt,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Tag,
  Users,
  Wallet,
} from "lucide-react";

export type ChatRole = "buyer" | "seller" | "admin";

export interface ChatLink {
  label: string;
  href: string;
  kind?: "catalog" | "guide";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  query?: string;
  links?: ChatLink[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface FaqPrompt {
  id: string;
  /** Chip label and the exact question sent to Darwin when clicked. */
  label: string;
  icon: LucideIcon;
  /** Real DigiMart pages that help answer this question. */
  links: ChatLink[];
}

export interface RoleChatConfig {
  label: string;
  placeholder: string;
  prompts: FaqPrompt[];
}

export const STORAGE_PREFIX = "digimart:darwin-chat:v1:";

export function storageKeyFor(userId: string) {
  return `${STORAGE_PREFIX}${userId}`;
}

export function createId(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

export function shortenText(value: string, maxLength: number) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trimEnd()}…`;
}

export function conversationTitle(text: string) {
  return shortenText(text, 42);
}

export function isSafeInternalHref(href: string) {
  return href.startsWith("/") && !href.startsWith("//");
}

/** Progress steps shown while Darwin is "thinking" before the preview reply appears. */
export const THINKING_STEPS = [
  "Reading your question",
  "Checking DigiMart help topics",
  "Drafting the preview reply",
] as const;

export const PREVIEW_REPLY_LEAD =
  "I'm in preview mode right now — my AI model isn't connected to DigiMart yet, so I can't generate a real answer to that yet. Once the model API is switched on, I'll answer questions like this right here.";

export function catalogLink(query: string): ChatLink {
  return {
    label: `Search catalog for “${shortenText(query, 36)}”`,
    href: `/products?search=${encodeURIComponent(query)}`,
    kind: "catalog",
  };
}

export function buildReplyLinks(query: string, faqLinks: ChatLink[] = []): ChatLink[] {
  const links: ChatLink[] = [];
  const seen = new Set<string>();

  for (const link of faqLinks) {
    if (!link || typeof link.href !== "string" || seen.has(link.href)) continue;
    if (!isSafeInternalHref(link.href)) continue;
    seen.add(link.href);
    links.push(link);
  }

  const catalog = catalogLink(query);
  if (!seen.has(catalog.href)) {
    links.push(catalog);
  }

  return links;
}

const BUYER_PROMPTS: FaqPrompt[] = [
  {
    id: "buyer-ui-kits",
    label: "Find UI kits under $40",
    icon: LayoutGrid,
    links: [],
  },
  {
    id: "buyer-downloads",
    label: "How do buyer downloads work?",
    icon: Download,
    links: [{ label: "Read the buyer guide", href: "/buyer-guide", kind: "guide" }],
  },
  {
    id: "buyer-purchases",
    label: "Where are my purchases?",
    icon: ShoppingBag,
    links: [
      { label: "Open purchases", href: "/dashboard/buyer/purchases", kind: "guide" },
      { label: "Buyer guide", href: "/buyer-guide", kind: "guide" },
    ],
  },
  {
    id: "buyer-licenses",
    label: "Explain digital product licenses",
    icon: FileText,
    links: [{ label: "View license terms", href: "/licenses", kind: "guide" }],
  },
  {
    id: "buyer-refunds",
    label: "What is the refund policy?",
    icon: RotateCcw,
    links: [{ label: "Read refund policy", href: "/refund-policy", kind: "guide" }],
  },
  {
    id: "buyer-seller",
    label: "How do I become a seller?",
    icon: Store,
    links: [
      { label: "Become a seller", href: "/become-seller", kind: "guide" },
      { label: "Seller guide", href: "/seller-guide", kind: "guide" },
    ],
  },
];

const SELLER_PROMPTS: FaqPrompt[] = [
  {
    id: "seller-payouts",
    label: "How do seller payouts work?",
    icon: Wallet,
    links: [
      { label: "Seller guide", href: "/seller-guide", kind: "guide" },
      { label: "Seller earnings", href: "/dashboard/seller/earnings", kind: "guide" },
    ],
  },
  {
    id: "seller-listing",
    label: "What makes a great product listing?",
    icon: Sparkles,
    links: [{ label: "Seller guide", href: "/seller-guide", kind: "guide" }],
  },
  {
    id: "seller-reviews",
    label: "How do product reviews work?",
    icon: Star,
    links: [
      { label: "Seller reviews", href: "/dashboard/seller/reviews", kind: "guide" },
      { label: "Seller guide", href: "/seller-guide", kind: "guide" },
    ],
  },
  {
    id: "seller-pricing",
    label: "How should I price my assets?",
    icon: Tag,
    links: [{ label: "Seller guide", href: "/seller-guide", kind: "guide" }],
  },
  {
    id: "seller-trending",
    label: "Which templates are trending?",
    icon: Search,
    links: [],
  },
  {
    id: "seller-policies",
    label: "Check platform policies",
    icon: FileText,
    links: [
      { label: "Terms of service", href: "/terms", kind: "guide" },
      { label: "Licenses", href: "/licenses", kind: "guide" },
    ],
  },
];

const ADMIN_PROMPTS: FaqPrompt[] = [
  {
    id: "admin-applications",
    label: "How do I review seller applications?",
    icon: FileCheck,
    links: [
      {
        label: "Seller applications",
        href: "/dashboard/admin/seller-applications",
        kind: "guide",
      },
    ],
  },
  {
    id: "admin-products",
    label: "How should I moderate products?",
    icon: Package,
    links: [
      { label: "Product moderation", href: "/dashboard/admin/products", kind: "guide" },
      { label: "License terms", href: "/licenses", kind: "guide" },
    ],
  },
  {
    id: "admin-orders",
    label: "Where can I view platform orders?",
    icon: Receipt,
    links: [
      { label: "Orders", href: "/dashboard/admin/orders", kind: "guide" },
      { label: "Payments", href: "/dashboard/admin/payments", kind: "guide" },
    ],
  },
  {
    id: "admin-reviews",
    label: "How does review moderation work?",
    icon: Star,
    links: [{ label: "Review moderation", href: "/dashboard/admin/reviews", kind: "guide" }],
  },
  {
    id: "admin-users",
    label: "How do I manage user accounts?",
    icon: Users,
    links: [{ label: "Manage users", href: "/dashboard/admin/users", kind: "guide" }],
  },
  {
    id: "admin-refunds",
    label: "What are DigiMart's refund rules?",
    icon: RotateCcw,
    links: [
      { label: "Refund policy", href: "/refund-policy", kind: "guide" },
      { label: "Terms of service", href: "/terms", kind: "guide" },
    ],
  },
];

export const ROLE_CHAT_CONFIG: Record<ChatRole, RoleChatConfig> = {
  buyer: {
    label: "Buyer",
    placeholder: "Ask Darwin about assets, licenses, or your orders…",
    prompts: BUYER_PROMPTS,
  },
  seller: {
    label: "Seller",
    placeholder: "Ask Darwin about listings, pricing, or payouts…",
    prompts: SELLER_PROMPTS,
  },
  admin: {
    label: "Admin",
    placeholder: "Ask Darwin about users, products, or platform policies…",
    prompts: ADMIN_PROMPTS,
  },
};
