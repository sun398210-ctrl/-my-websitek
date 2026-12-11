import type { Metadata } from "next";
import Link from "next/link";
import { Cpu, Lock, ShieldCheck, Zap } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About & Privacy — Browser-Based PDF Converter",
  description:
    "Learn how PDFMaster converts PDF, Word, Excel, JPG, and Text files 100% locally in your browser with zero server uploads.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700">
          <ShieldCheck className="w-3.5 h-3.5" />
          About PDFMaster
        </span>
        <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          Built for Speed. Engineered for <span className="text-blue-600">Privacy</span>.
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600">
          Traditional online PDF websites force you to upload private contracts,
          tax forms, and resumes to unknown remote servers. PDFMaster flips that
          model completely: every single converter runs directly inside your web
          browser.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-3">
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
              title: "Instant Turnaround",
              desc: "No upload queues or server bottlenecks—conversions finish in seconds.",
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
          className="mt-14 rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-xs space-y-5"
        >
          <h2 className="text-2xl font-bold text-slate-900">
            Privacy-First Architecture
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600">
            When you select or drag a PDF, DOCX, or JPG into PDFMaster, the file
            is read locally via the browser&apos;s <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">File</code>{" "}
            and <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">ArrayBuffer</code> APIs.
            Our conversion workers run strictly inside your browser tab, generate a
            local Blob URL, and clean up memory when you clear or close the tab.
          </p>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>We do not store, transmit, inspect, or log your document contents.</li>
            <li>
              Free plan daily usage counters (2 files/day) are stored solely in your
              own browser&apos;s <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">localStorage</code>.
            </li>
            <li>
              Read our complete{" "}
              <Link href="/privacy" className="font-semibold text-blue-600 hover:underline">
                Privacy Policy
              </Link>{" "}
              or{" "}
              <Link href="/contact" className="font-semibold text-blue-600 hover:underline">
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
