import { redirectToPaymentResult } from "@/lib/payment-result-redirect";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Legacy success result route -> canonical `/payment?result=success` popup. */
export default async function PaymentSuccessRedirect({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  redirectToPaymentResult("success", await searchParams);
}
