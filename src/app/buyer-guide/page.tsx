import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { RESOURCE_PAGES, RESOURCES_SIDEBAR } from "@/data/info-pages";

export default function BuyerGuidePage() {
  const cfg = RESOURCE_PAGES["/buyer-guide"];
  return <InfoDocLayout {...cfg} sidebarLinks={RESOURCES_SIDEBAR} activeHref="/buyer-guide" />;
}
