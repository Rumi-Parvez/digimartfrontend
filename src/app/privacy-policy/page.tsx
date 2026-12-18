import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { LEGAL_PAGES, LEGAL_SIDEBAR } from "@/data/info-pages";

export default function PrivacyPolicyPage() {
  const cfg = LEGAL_PAGES["/privacy-policy"];
  return <InfoDocLayout {...cfg} sidebarLinks={LEGAL_SIDEBAR} activeHref="/privacy-policy" />;
}
