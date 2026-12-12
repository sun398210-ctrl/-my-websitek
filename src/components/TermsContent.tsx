import Link from "next/link";
import { FileCheck2, Scale, ShieldCheck } from "lucide-react";

export function TermsContent() {
  return (
    <div className="bg-gradient-to-b from-blue-50/50 via-white to-white">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3.5 py-1 text-xs font-semibold text-blue-700 shadow-2xs">
          <Scale className="w-3.5 h-3.5 text-blue-600" />
          Terms &amp; Conditions
        </span>

        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          Terms and Conditions
        </h1>
        <p className="mt-3 text-xs font-medium text-slate-500">
          Last updated: December 12, 2026 · Website:{" "}
          <Link href="/" className="text-blue-600 hover:underline">
            https://pdf-converter7.vercel.app
          </Link>
        </p>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Welcome to PDFMaster. By accessing or using our website and browser-based
          PDF tools, you agree to the following Terms and Conditions. Please read
          them carefully before using any converter.
        </p>

        <div className="mt-10 space-y-6">
          {[
            {
              title: "1. Free Tools Provided \"As Is\"",
              body: "All PDF tools on PDFMaster (https://pdf-converter7.vercel.app)—including PDF to Word, Merge PDF, Split PDF, Compress PDF, JPG to PDF, PDF to JPG, Word to PDF, and PDF to Excel—are free for personal and educational use and are provided on an \"as is\" and \"as available\" basis without warranties of any kind.",
            },
            {
              title: "2. User Responsibility for Own Files",
              body: "Every user is solely responsible for their own files. Because all PDF processing runs 100% locally inside your web browser and we never collect, store, or review your documents, you are responsible for maintaining backups of original files and ensuring you hold legal rights to convert or edit any document.",
            },
            {
              title: "3. No Illegal Use",
              body: "You agree to use PDFMaster strictly for lawful purposes. No illegal use is permitted—including processing unlawful or infringing material, violating copyright laws, attempting to bypass authorized protections on documents you do not own, distributing malware, or disrupting website infrastructure.",
            },
            {
              title: "4. Not Responsible for Data Loss",
              body: "While we strive for fast, accurate browser conversions, client-side memory limits and complex document layouts may occasionally affect formatting. PDFMaster is not liable for any data loss, file corruption, or formatting discrepancies.",
            },
            {
              title: "5. Advertising & Analytics",
              body: "To keep our tools free, PDFMaster uses basic Google Analytics for traffic measurement and Google AdSense for advertising, as explained in our Privacy Policy.",
            },
            {
              title: "6. Updates to These Terms Anytime",
              body: "We may update these Terms and Conditions anytime without prior notice. Continued use of the website after updates are posted constitutes acceptance of the revised terms.",
            },
            {
              title: "7. Contact Us",
              body: "If you have questions about these Terms & Conditions, please email support@pdf-converter7.vercel.app or visit our Contact Us page.",
            },
          ].map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:border-blue-200 transition-colors"
            >
              <h2 className="text-lg font-bold text-slate-900">{sec.title}</h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-3xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5 text-blue-100" />
            <div>
              <h2 className="text-lg font-bold">Need Clarification or Support?</h2>
              <p className="text-sm text-blue-100 mt-1">
                Review our{" "}
                <Link href="/privacy-policy" className="underline font-semibold">
                  Privacy Policy
                </Link>{" "}
                or send a message to{" "}
                <a
                  href="mailto:support@pdf-converter7.vercel.app"
                  className="underline font-semibold"
                >
                  support@pdf-converter7.vercel.app
                </a>
                .
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/contact"
              className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-blue-700 hover:bg-blue-50 transition-colors"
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
