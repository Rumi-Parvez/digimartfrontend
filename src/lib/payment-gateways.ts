export const PAYMENT_GATEWAY_IDS = ["stripe", "sslcommerz"] as const;

export type PaymentGatewayId = (typeof PAYMENT_GATEWAY_IDS)[number];

/** Payment outcomes shown in the result popup on `/payment`. */
export const PAYMENT_RESULT_KINDS = ["success", "fail", "cancel"] as const;
export type PaymentResultKind = (typeof PAYMENT_RESULT_KINDS)[number];

export function isPaymentResultKind(value?: string | null): value is PaymentResultKind {
  return Boolean(value) && (PAYMENT_RESULT_KINDS as readonly string[]).includes(value as string);
}

/** Canonical `/payment` URL that opens the result popup for an order. */
export function paymentResultHref(
  kind: PaymentResultKind,
  orderId: string,
  options: { gateway?: string | null; sessionId?: string | null; reason?: string | null } = {},
): string {
  const params = new URLSearchParams({ orderId, result: kind });
  if (options.gateway) params.set("gateway", options.gateway);
  if (options.sessionId) params.set("session_id", options.sessionId);
  if (options.reason) params.set("reason", options.reason);
  return `/payment?${params.toString()}`;
}

/** Currency each gateway collects in. Site prices are USD; SSLCommerz collects BDT. */
export const PAYMENT_GATEWAY_CURRENCY: Record<PaymentGatewayId, string> = {
  stripe: "USD",
  sslcommerz: "BDT",
};

/** Round a money amount to 2 decimals (same rounding the backend applies). */
export function roundMoney(amount: number): number {
  return Math.round((Number(amount) || 0) * 100) / 100;
}

/**
 * Convert a server-locked USD order total into the BDT amount SSLCommerz will collect.
 * This is display-only: the backend recomputes and locks the same conversion at checkout.
 */
export function convertUsdToBdt(usdAmount: number, usdToBdtRate: number): number {
  return roundMoney((Number(usdAmount) || 0) * (Number(usdToBdtRate) || 0));
}

/** Format an amount for display, e.g. `$24.99` or `৳3,047.80`. */
export function formatMoney(amount: number, currency = "USD"): string {
  const value = Number(amount) || 0;
  const code = (currency || "USD").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      currencyDisplay: code === "BDT" ? "narrowSymbol" : "symbol",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${code} ${value.toFixed(2)}`;
  }
}

export interface PaymentGatewayInfo {
  id: PaymentGatewayId;
  name: string;
  description: string;
  methods: string[];
  howItWorks: string[];
}

export const PAYMENT_GATEWAY_INFO: Record<PaymentGatewayId, PaymentGatewayInfo> = {
  stripe: {
    id: "stripe",
    name: "Stripe",
    description:
      "Pay by card or digital wallet on Stripe's secure hosted checkout. Visa, Mastercard, American Express, Apple Pay and Google Pay are supported.",
    methods: ["Visa", "Mastercard", "Amex", "Apple Pay", "Google Pay"],
    howItWorks: [
      "Continue to Stripe's hosted checkout — prices are locked from your order stored on our server.",
      "Pay by card or digital wallet. Digimart never sees or stores your card details.",
      "Stripe confirms the payment securely; your order is marked paid and downloads unlock immediately.",
      "You receive notifications for successful, failed, or cancelled payments — retry anytime.",
    ],
  },
  sslcommerz: {
    id: "sslcommerz",
    name: "SSLCommerz",
    description:
      "Pay with cards, mobile banking, internet banking and wallets through SSLCommerz's secure hosted payment page.",
    methods: ["Visa", "Mastercard", "Mobile banking", "Internet banking", "Wallets"],
    howItWorks: [
      "Continue to SSLCommerz's hosted payment page — prices are locked from your order stored on our server.",
      "Your USD order total is converted to Bangladeshi Taka (BDT) at our server-locked rate; SSLCommerz collects the payment in BDT.",
      "Pay with a card, mobile banking, internet banking or wallet. Digimart never sees or stores your payment credentials.",
      "SSLCommerz validates the payment with our server; your order is marked paid and downloads unlock immediately.",
      "You receive notifications for successful, failed, or cancelled payments — retry anytime.",
    ],
  },
};

export const DEFAULT_PAYMENT_STEPS = [
  "Choose a payment method — prices are locked from your order stored on our server.",
  "Complete payment on the provider's secure hosted page. Digimart never sees or stores your card details.",
  "The provider confirms the payment with our server; your order is marked paid and downloads unlock immediately.",
  "You receive notifications for successful, failed, or cancelled payments — retry anytime.",
];

/** Human-readable gateway name. Falls back to `fallback` for unknown values. */
export function gatewayName(gateway?: string | null, fallback = "the payment provider"): string {
  switch (gateway) {
    case "stripe":
      return "Stripe";
    case "sslcommerz":
      return "SSLCommerz";
    case "free":
      return "Free claim";
    default:
      return fallback;
  }
}

/** Label for receipt / payment details rows (never shows CSS-capitalized ids). */
export function paymentMethodLabel(gateway?: string | null): string {
  switch (gateway) {
    case "stripe":
      return "Stripe";
    case "sslcommerz":
      return "SSLCommerz";
    case "free":
      return "Free claim (no payment)";
    case null:
    case undefined:
    case "":
      return "Secure checkout";
    default:
      return gateway;
  }
}
