import { redirectToPaymentResult } from "@/lib/payment-result-redirect";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Legacy cancelled result route -> canonical `/payment?result=cancel` popup. */
export default async function PaymentCancelledRedirect({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  redirectToPaymentResult("cancel", await searchParams);
}
