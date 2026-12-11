import type { Metadata } from "next";
import Link from "next/link";
import { Globe, Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Us — Support & Feedback",
  description:
    "Contact PDFMaster support via our online form or email support@pdf-converter7.vercel.app. Visit https://pdf-converter7.vercel.app for free browser PDF tools.",
  path: "/contact",
});

export default function ContactPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact" },
  ]);

  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700">
            <MessageSquare className="w-3.5 h-3.5" />
            Contact Us
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Contact Us — PDFMaster Support
          </h1>
          <p className="mt-2.5 text-base text-slate-600">
            Have questions, feedback, or tool requests? Fill out the contact
            form below or email us directly anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <ContactForm />
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Mail className="w-4 h-4" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-slate-900">
                Email Support
              </h2>
              <p className="mt-1 text-xs text-slate-600 break-all">
                <a
                  href="mailto:support@pdf-converter7.vercel.app"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  support@pdf-converter7.vercel.app
                </a>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Globe className="w-4 h-4" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-slate-900">Website</h2>
              <p className="mt-1 text-xs text-slate-600 break-all">
                <Link
                  href="/"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  https://pdf-converter7.vercel.app
                </Link>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-slate-900">
                Privacy Guarantee
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Because PDFMaster processes every file inside your browser, we
                never collect, store, or share your documents. See our{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
