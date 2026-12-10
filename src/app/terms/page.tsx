import type { Metadata } from "next";
import Link from "next/link";
import { FileCheck2, Scale, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms and Conditions — PDFMaster Usage Rules",
  description:
    "Read PDFMaster Terms and Conditions covering free browser-based PDF tools, Pro plans, intellectual property, acceptable use, and service limitations.",
  keywords: [
    "PDFMaster terms and conditions",
    "PDFMaster terms of service",
    "PDF converter usage rules",
  ],
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms and Conditions | PDFMaster",
    description:
      "Clear and transparent Terms and Conditions for using PDFMaster browser-based PDF tools.",
    type: "website",
  },
};

export default function TermsPage() {
  return (
    <div className="bg-gradient-to-b from-pink-50/70 via-purple-50/40 to-white">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-purple-700 shadow-2xs">
          <Scale className="w-3.5 h-3.5 text-pink-600" />
          Terms and Conditions
        </span>

        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          Terms and{" "}
          <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Conditions
          </span>
        </h1>
        <p className="mt-3 text-xs font-medium text-slate-500">
          Last updated: December 10, 2026 · Website: https://pdf-converter7.vercel.app
        </p>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Welcome to PDFMaster. By accessing or using our website and free browser-based PDF
          tools, you agree to follow these Terms and Conditions. Please read them carefully
          before using any converter.
        </p>

        <div className="mt-10 space-y-6">
          {[
            {
              title: "1. Acceptance of Terms",
              body: "By visiting PDFMaster (https://pdf-converter7.vercel.app) or running any tool such as PDF to Word, Word to PDF, Merge PDF, Split PDF, Compress PDF, JPG to PDF, PDF to JPG, or PDF to Text, you confirm that you have read, understood, and accepted these Terms and Conditions along with our Privacy Policy and Disclaimer.",
            },
            {
              title: "2. How Our Browser-Based Service Works",
              body: "PDFMaster executes document processing directly inside your own web browser using client-side JavaScript libraries (including pdf-lib and pdfjs-dist). Because your files remain on your own device and are never uploaded to our servers, you retain complete ownership and responsibility for every file you process.",
            },
            {
              title: "3. Free Plan & Pro Subscription Terms",
              body: "Our Free tier provides access to all core PDF converters with a daily allowance stored locally in your browser. Optional Pro access lifts daily usage limits for high-volume workflows. We reserve the right to update tool features, free quotas, or pricing plans at any time with notice posted on our Pricing page.",
            },
            {
              title: "4. Acceptable and Lawful Use",
              body: "You agree to use PDFMaster strictly for lawful purposes. You must own the documents you convert or hold proper permission from the copyright owner. You may not use our site to process illegal material, distribute malware, attempt to disrupt website availability, or scrape automated traffic against our hosting infrastructure.",
            },
            {
              title: "5. Intellectual Property Rights",
              body: "All branding, user interface designs, blog tutorials, source code, and original text published on PDFMaster belong to PDFMaster unless otherwise noted. You retain 100% copyright and ownership over your own personal or business documents converted through our tools.",
            },
            {
              title: "6. Third-Party Links and Advertising",
              body: "PDFMaster may display informational links or third-party advertisements (such as Google AdSense) to keep our tools free for everyone. We are not responsible for the content, privacy practices, or services offered by external websites linked from our pages or advertisements.",
            },
            {
              title: "7. Limitation of Liability",
              body: "PDFMaster tools are provided on an 'as is' and 'as available' basis. While we strive for fast, accurate conversions, browser memory limits and complex document formatting can occasionally cause unexpected output. Always keep a backup copy of important original files before converting or compressing.",
            },
            {
              title: "8. Changes to These Terms",
              body: "We may revise these Terms and Conditions periodically to reflect new tools, legal standards, or site improvements. Continued use of PDFMaster after updates are published means you accept the updated terms.",
            },
          ].map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-pink-100 bg-white p-6 sm:p-7 shadow-xs hover:border-purple-200 transition-colors"
            >
              <h2 className="text-lg font-bold text-slate-900">{sec.title}</h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-3xl bg-gradient-to-r from-pink-600 to-purple-600 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5 text-pink-100" />
            <div>
              <h2 className="text-lg font-bold">Need Clarification or Support?</h2>
              <p className="text-sm text-pink-100 mt-1">
                Review our Privacy Policy, Disclaimer, or send a message to our team anytime.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/contact"
              className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-purple-700 hover:bg-pink-50 transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              All PDF Tools
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
