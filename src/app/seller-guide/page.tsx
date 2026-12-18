import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { RESOURCE_PAGES, RESOURCES_SIDEBAR } from "@/data/info-pages";

export default function SellerGuidePage() {
  const cfg = RESOURCE_PAGES["/seller-guide"];
  return <InfoDocLayout {...cfg} sidebarLinks={RESOURCES_SIDEBAR} activeHref="/seller-guide" />;
}
