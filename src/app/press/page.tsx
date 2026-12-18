import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { COMPANY_PAGES, COMPANY_SIDEBAR } from "@/data/info-pages";

export default function PressPage() {
  const cfg = COMPANY_PAGES["/press"];
  return <InfoDocLayout {...cfg} sidebarLinks={COMPANY_SIDEBAR} activeHref="/press" />;
}
