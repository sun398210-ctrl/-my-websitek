import type { Metadata } from "next";
import { TermsContent } from "@/components/TermsContent";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions — Free PDF Tools Usage Rules",
  description:
    "PDFMaster Terms & Conditions: all PDF tools are free and provided \"as is\", users are responsible for their own files, and no illegal use is permitted.",
  path: "/terms-and-conditions",
  keywords: [
    "PDFMaster terms and conditions",
    "free PDF converter terms",
    "terms of use",
  ],
});

export default function TermsAndConditionsPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms-and-conditions" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <TermsContent />
    </>
  );
}
