import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { COMPANY_PAGES, COMPANY_SIDEBAR } from "@/data/info-pages";

export default function AboutPage() {
  const cfg = COMPANY_PAGES["/about"];
  return <InfoDocLayout {...cfg} sidebarLinks={COMPANY_SIDEBAR} activeHref="/about" />;
}
