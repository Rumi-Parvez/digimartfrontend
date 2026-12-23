import { redirectToPaymentResult } from "@/lib/payment-result-redirect";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Legacy failed result route -> canonical `/payment?result=fail` popup. */
export default async function PaymentFailedRedirect({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  redirectToPaymentResult("fail", await searchParams);
}
