import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { LEGAL_PAGES, LEGAL_SIDEBAR } from "@/data/info-pages";

export default function CookiesPage() {
  const cfg = LEGAL_PAGES["/cookies"];
  return <InfoDocLayout {...cfg} sidebarLinks={LEGAL_SIDEBAR} activeHref="/cookies" />;
}
