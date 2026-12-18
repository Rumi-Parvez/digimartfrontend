import { InfoDocLayout } from "@/components/shared/info-doc-layout";
import { RESOURCE_PAGES, RESOURCES_SIDEBAR } from "@/data/info-pages";

export default function HelpPage() {
  const cfg = RESOURCE_PAGES["/help"];
  return <InfoDocLayout {...cfg} sidebarLinks={RESOURCES_SIDEBAR} activeHref="/help" />;
}
