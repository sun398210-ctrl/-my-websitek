import type { Metadata } from "next";
import { TermsContent } from "@/components/TermsContent";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms and Conditions — Free PDF Converter Usage Rules",
  description:
    "Read PDFMaster Terms and Conditions: tools are free and provided \"as is\", users are responsible for their own files, and no illegal use is allowed.",
  path: "/terms-and-conditions",
  noIndex: true,
});

export default function LegacyTermsPage() {
  return <TermsContent />;
}
