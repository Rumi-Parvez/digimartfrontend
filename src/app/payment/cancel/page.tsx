import { redirectToPaymentResult } from "@/lib/payment-result-redirect";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Legacy cancel alias -> canonical `/payment?result=cancel` popup. */
export default async function LegacyPaymentCancelRedirect({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  redirectToPaymentResult("cancel", await searchParams);
}
