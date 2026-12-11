import { ToolLandingPage } from "@/components/ToolLandingPage";
import { getToolPageMetadata } from "@/lib/tool-metadata";

export const metadata = getToolPageMetadata("word-to-pdf");

export default function WordToPdfPage() {
  return <ToolLandingPage slug="word-to-pdf" />;
}
