import { redirect } from "next/navigation";
import type { PaymentResultKind } from "@/lib/payment-gateways";

type SearchParamsRecord = Record<string, string | string[] | undefined>;

const RESULT_PARAM_KEYS = ["orderId", "gateway", "session_id", "reason", "pending"] as const;

/**
 * Legacy `/payment/{success|fail|cancel}` links and gateway redirects land here.
 * Send them to the canonical `/payment` URL, which opens the result popup over the
 * payment page (the URL path stays `/payment`).
 */
export function redirectToPaymentResult(
  kind: PaymentResultKind,
  searchParams: SearchParamsRecord,
): never {
  const query = new URLSearchParams();
  for (const key of RESULT_PARAM_KEYS) {
    const raw = searchParams[key];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value) query.set(key, value);
  }
  query.set("result", kind);
  redirect(`/payment?${query.toString()}`);
}
