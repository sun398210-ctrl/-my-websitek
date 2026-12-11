import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";

export const metadata = getToolPageMetadata("pdf-to-word");

export default function PdfToWordPage() {
  return <ToolLandingPage slug="pdf-to-word" />;
}
