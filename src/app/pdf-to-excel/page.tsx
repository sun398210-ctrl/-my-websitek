import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";

export const metadata = getToolPageMetadata("pdf-to-excel");

export default function PdfToExcelPage() {
  return <ToolLandingPage slug="pdf-to-excel" />;
}
