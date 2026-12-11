import type { Metadata } from "next";
import { PrivacyPolicyContent } from "@/components/PrivacyPolicyContent";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy — Zero File Uploads & AdSense Disclosure",
  description:
    "PDFMaster Privacy Policy: We do not collect, store, or share user files. All PDF conversions happen in your browser. Contact support@pdf-converter7.vercel.app.",
  path: "/privacy-policy",
  keywords: [
    "PDFMaster privacy policy",
    "browser PDF converter privacy",
    "Google AdSense cookies policy",
  ],
});

export default function PrivacyPolicyPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <PrivacyPolicyContent />
    </>
  );
}
