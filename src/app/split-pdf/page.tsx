import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";

export const metadata = getToolPageMetadata("split-pdf");

export default function SplitPdfPage() {
  return <ToolLandingPage slug="split-pdf" />;
}
