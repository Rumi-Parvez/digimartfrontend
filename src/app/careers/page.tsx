import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { COMPANY_PAGES, COMPANY_SIDEBAR } from "@/data/info-pages";

export default function CareersPage() {
  const cfg = COMPANY_PAGES["/careers"];
  return <InfoDocLayout {...cfg} sidebarLinks={COMPANY_SIDEBAR} activeHref="/careers" />;
}
