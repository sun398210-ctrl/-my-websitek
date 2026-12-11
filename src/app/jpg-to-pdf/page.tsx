import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";

export const metadata = getToolPageMetadata("jpg-to-pdf");

export default function JpgToPdfPage() {
  return <ToolLandingPage slug="jpg-to-pdf" />;
}
