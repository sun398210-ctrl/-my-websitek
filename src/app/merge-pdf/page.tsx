import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";

export const metadata = getToolPageMetadata("merge-pdf");

export default function MergePdfPage() {
  return <ToolLandingPage slug="merge-pdf" />;
}
