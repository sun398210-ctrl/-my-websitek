import type { Metadata } from "next";
import PrivacyPolicyPage from "@/app/privacy-policy/page";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy — Client-Side Processing",
  description:
    "PDF-Converter7 Privacy Policy: core PDF conversions run locally in browser memory without archiving your documents.",
  path: "/privacy-policy",
});

export default function PrivacyAliasPage() {
  return <PrivacyPolicyPage />;
}
