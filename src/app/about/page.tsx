import type { Metadata } from "next";
import Link from "next/link";
import { Cpu, GraduationCap, Lock, ShieldCheck, Zap } from "lucide-react";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Us — Free Online PDF Converter Without Signup",
  description:
    "PDFMaster is a free online PDF Converter to convert, merge, compress, and edit PDF files without signup—simple, fast, and free for students, teachers, and professionals.",
  path: "/about",
});

export default function AboutPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
  ]);

  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700">
          <ShieldCheck className="w-3.5 h-3.5" />
          About Us
        </span>

        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          Simple, Fast &amp; Free <span className="text-blue-600">PDF Tools</span>
        </h1>

        <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-700">
          <strong>PDF Converter (PDFMaster)</strong> at{" "}
          <Link href="/" className="font-semibold text-blue-600 hover:underline">
            pdf-converter7.vercel.app
          </Link>{" "}
          provides free PDF tools—including{" "}
          <Link href="/pdf-to-word" className="font-semibold text-blue-600 hover:underline">
            PDF to Word
          </Link>
          ,{" "}
          <Link href="/merge-pdf" className="font-semibold text-blue-600 hover:underline">
            Merge PDF
          </Link>
          ,{" "}
          <Link href="/split-pdf" className="font-semibold text-blue-600 hover:underline">
            Split PDF
          </Link>
          ,{" "}
          <Link href="/compress-pdf" className="font-semibold text-blue-600 hover:underline">
            Compress PDF
          </Link>
          , and{" "}
          <Link href="/jpg-to-pdf" className="font-semibold text-blue-600 hover:underline">
            JPG to PDF
          </Link>
          —all 100% browser-based with no file upload, no signup, and privacy-first
          processing for students and professionals.
        </p>

        {/* Mission Card */}
        <div className="mt-8 rounded-3xl border border-blue-200 bg-blue-50/50 p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xs">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
            <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-slate-700">
              Our mission is to make PDF tools simple, fast, and free for
              students, teachers, and professionals. Whether you are submitting a
              university assignment, preparing classroom worksheets, or organizing
              client contracts, you should never have to install heavy software or
              upload sensitive files to unknown servers.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {[
            {
              icon: Lock,
              title: "Zero File Uploads",
              desc: "Files stay inside your device memory from drop to download.",
            },
            {
              icon: Cpu,
              title: "pdf-lib & PDF.js",
              desc: "Powered by Mozilla PDF.js rendering and pdf-lib binary assembly.",
            },
            {
              icon: Zap,
              title: "No Signup Required",
              desc: "Convert, merge, split, and compress PDFs instantly in your browser.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-slate-900">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">{card.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Privacy Overview Section */}
        <section
          id="privacy"
          className="mt-12 rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-xs space-y-5"
        >
          <h2 className="text-2xl font-bold text-slate-900">
            Privacy-First Architecture
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600">
            When you select or drag a PDF, DOCX, or JPG into PDFMaster, the file
            is read locally via your browser&apos;s{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              File
            </code>{" "}
            and{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              ArrayBuffer
            </code>{" "}
            APIs. All processing happens strictly inside your browser tab, and
            no documents are ever stored or shared.
          </p>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>We do not collect, store, transmit, or share your files.</li>
            <li>
              Works across desktop, tablet, Android, and iPhone browsers without
              app downloads.
            </li>
            <li>
              Read our{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-blue-600 hover:underline"
              >
                Privacy Policy
              </Link>
              ,{" "}
              <Link
                href="/terms-and-conditions"
                className="font-semibold text-blue-600 hover:underline"
              >
                Terms &amp; Conditions
              </Link>
              , or{" "}
              <Link
                href="/contact"
                className="font-semibold text-blue-600 hover:underline"
              >
                Contact Us
              </Link>
              .
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
