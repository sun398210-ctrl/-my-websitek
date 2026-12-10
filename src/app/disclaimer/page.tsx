import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, BookOpen, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Disclaimer — Accuracy, Privacy & External Links | PDFMaster",
  description:
    "Read the official PDFMaster Disclaimer regarding local browser PDF conversions, educational blog guides, advertisements, and no-warranty terms.",
  keywords: [
    "PDFMaster disclaimer",
    "online pdf tool disclaimer",
    "browser pdf converter notice",
  ],
  alternates: {
    canonical: "/disclaimer",
  },
  openGraph: {
    title: "Disclaimer | PDFMaster",
    description:
      "Important legal disclaimer covering PDFMaster tools, tutorials, and external links.",
    type: "website",
  },
};

export default function DisclaimerPage() {
  return (
    <div className="bg-gradient-to-b from-purple-50/60 via-pink-50/40 to-white">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-pink-700 shadow-2xs">
          <AlertTriangle className="w-3.5 h-3.5 text-purple-600" />
          Legal Disclaimer
        </span>

        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          Website{" "}
          <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Disclaimer
          </span>
        </h1>
        <p className="mt-3 text-xs font-medium text-slate-500">
          Last updated: December 10, 2026 · PDFMaster (https://pdf-converter7.vercel.app)
        </p>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          The information and free PDF utilities provided on PDFMaster are offered in good
          faith for general productivity, educational, and informational purposes only.
        </p>

        <div className="mt-10 space-y-6">
          {[
            {
              title: "1. General Information & Educational Guides",
              body: "All blog articles, step-by-step tutorials, and troubleshooting tips published on PDFMaster are written to help everyday users manage PDF files easily. While we work hard to keep every guide accurate and up to date for 2026, we make no guarantees regarding completeness or suitability for specialized legal, financial, or archival compliance.",
            },
            {
              title: "2. Conversion Output & Backup Responsibility",
              body: "Because PDFMaster converts documents locally in your web browser, results depend on your device memory, browser version, and the internal structure of your source file. Complex scanned PDFs, heavily encrypted files, or custom fonts may render differently after conversion. You should always review your downloaded file and keep a backup of original documents.",
            },
            {
              title: "3. Password & Security Guidance",
              body: "Any instructions shared on PDFMaster regarding PDF passwords or document unlocking apply strictly to documents that you personally own or have explicit legal authorization to access and modify. PDFMaster does not support or encourage bypassing copyright protection or unauthorized document access.",
            },
            {
              title: "4. No Professional or Legal Advice",
              body: "Nothing on PDFMaster—including our Privacy Policy, Terms, FAQ, or Blog guides—constitutes formal legal, tax, or cybersecurity advice. For official regulatory or business compliance questions, consult a qualified professional.",
            },
            {
              title: "5. External Links & AdSense Disclosures",
              body: "PDFMaster may display advertisements through Google AdSense or link to third-party software and educational resources. External sites operate under their own privacy policies and terms of service. Clicking an advertisement or third-party link means you leave PDFMaster and assume responsibility for reviewing that site's terms.",
            },
            {
              title: "6. Contact Regarding This Disclaimer",
              body: "If you spot an error in any tutorial or have questions about this Disclaimer, please reach out through our Contact page so our team can review and update it promptly.",
            },
          ].map((item) => (
            <section
              key={item.title}
              className="rounded-2xl border border-purple-100 bg-white p-6 sm:p-7 shadow-xs hover:border-pink-200 transition-colors"
            >
              <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                {item.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-pink-200 bg-gradient-to-r from-pink-50 via-purple-50 to-pink-50 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-purple-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                100% Local Browser Processing
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Explore our Privacy Policy or read our step-by-step PDF guides.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/privacy"
              className="rounded-full bg-gradient-to-r from-pink-600 to-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              Privacy Policy
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-white px-5 py-2.5 text-xs font-semibold text-purple-700 hover:bg-purple-50 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Read Blog
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
