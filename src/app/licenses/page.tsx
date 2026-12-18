import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { LEGAL_PAGES, LEGAL_SIDEBAR } from "@/data/info-pages";

export default function LicensesPage() {
  const cfg = LEGAL_PAGES["/licenses"];
  return <InfoDocLayout {...cfg} sidebarLinks={LEGAL_SIDEBAR} activeHref="/licenses" />;
}
