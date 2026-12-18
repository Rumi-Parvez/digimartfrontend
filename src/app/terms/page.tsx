import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { LEGAL_PAGES, LEGAL_SIDEBAR } from "@/data/info-pages";

export default function TermsPage() {
  const cfg = LEGAL_PAGES["/terms"];
  return <InfoDocLayout {...cfg} sidebarLinks={LEGAL_SIDEBAR} activeHref="/terms" />;
}
