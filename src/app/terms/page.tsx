import type { Metadata } from "next";
import TermsAndConditionsPage from "@/app/terms-and-conditions/page";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions",
  description:
    "Read PDF-Converter7 Terms and Conditions regarding authorized document processing, acceptable use, and service disclosures.",
  path: "/terms-and-conditions",
});

export default function TermsAliasPage() {
  return <TermsAndConditionsPage />;
}
