import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";

export const metadata = getToolPageMetadata("pdf-to-text");

export default function PdfToTextPage() {
  return <ToolLandingPage slug="pdf-to-text" />;
}
