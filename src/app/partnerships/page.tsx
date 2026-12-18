import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { COMPANY_PAGES, COMPANY_SIDEBAR } from "@/data/info-pages";

export default function PartnershipsPage() {
  const cfg = COMPANY_PAGES["/partnerships"];
  return <InfoDocLayout {...cfg} sidebarLinks={COMPANY_SIDEBAR} activeHref="/partnerships" />;
}
