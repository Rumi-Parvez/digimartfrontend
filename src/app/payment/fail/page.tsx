import { redirectToPaymentResult } from "@/lib/payment-result-redirect";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Legacy fail alias -> canonical `/payment?result=fail` popup. */
export default async function LegacyPaymentFailRedirect({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  redirectToPaymentResult("fail", await searchParams);
}
