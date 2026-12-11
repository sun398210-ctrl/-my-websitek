import type { Metadata } from "next";
import { PrivacyPolicyContent } from "@/components/PrivacyPolicyContent";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy — Zero Server Uploads",
  description:
    "PDFMaster Privacy Policy: All PDF conversions run 100% locally in your browser without uploading or storing your documents.",
  path: "/privacy-policy",
  noIndex: true,
});

export default function PrivacyPage() {
  return <PrivacyPolicyContent />;
}
