import Link from "next/link";
import { notFound } from "next/navigation";
import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { USE_CASE_PAGES, USE_CASES_SIDEBAR } from "@/data/info-pages";

export default async function UseCaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cfg = USE_CASE_PAGES[slug];
  if (!cfg) {
    notFound();
  }

  return (
    <InfoDocLayout
      {...cfg}
      sidebarLinks={USE_CASES_SIDEBAR}
      activeHref={`/use-cases/${slug}`}
      extraContent={
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/products"
            className="rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
          >
            Explore Digital Products
          </Link>
          <Link
            href="/become-seller"
            className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:border-[#ed6507] hover:text-[#ed6507]"
          >
            Become a Seller
          </Link>
        </div>
      }
    />
  );
}
