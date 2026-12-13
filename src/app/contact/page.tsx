import type { Metadata } from "next";
import Link from "next/link";
import { Globe, Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
  SITE_URL,
  SUPPORT_EMAIL,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Us — Support & Feedback",
  description:
    "Contact PDF-Converter7 support via our secure contact form or email support@pdf-converter7.vercel.app for feedback, bug reports, or data deletion inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact" },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/40 via-white to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <MessageSquare className="w-3.5 h-3.5" />
            Contact Us
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Contact PDF-Converter7 Support
          </h1>
          <p className="mt-2.5 text-base text-slate-600 dark:text-slate-400">
            Have questions, bug reports, tool requests, or account/data inquiries? Send
            us a message below or email support directly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <ContactForm />
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <Mail className="w-4 h-4" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                Email Support
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 break-all">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {SUPPORT_EMAIL}
                </a>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <Globe className="w-4 h-4" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                Platform URL
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 break-all">
                <Link
                  href="/"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {SITE_URL}
                </Link>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                Zero Document Storage
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Core conversions run locally in browser memory, so please do not attach
                confidential PDFs to support emails unless troubleshooting a non-sensitive
                test file.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
