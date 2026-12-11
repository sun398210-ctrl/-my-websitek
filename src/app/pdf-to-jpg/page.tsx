import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";

export const metadata = getToolPageMetadata("pdf-to-jpg");

export default function PdfToJpgPage() {
  return <ToolLandingPage slug="pdf-to-jpg" />;
}
