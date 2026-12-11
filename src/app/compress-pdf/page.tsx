import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";

export const metadata = getToolPageMetadata("compress-pdf");

export default function CompressPdfPage() {
  return <ToolLandingPage slug="compress-pdf" />;
}
