import type { Metadata } from "next";
import { Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Support & Feedback",
  description:
    "Have a question about PDFMaster tools, Pro unlimited plans, or browser-only PDF privacy? Send our team a message.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700">
            <MessageSquare className="w-3.5 h-3.5" />
            Contact Support
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Get in Touch with PDFMaster
          </h1>
          <p className="mt-2.5 text-base text-slate-600">
            Questions about Pro plans ($5/month unlimited), custom team workflows,
            or browser compatibility? We&apos;d love to hear from you.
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
              <p className="mt-1 text-xs text-slate-600">
                support@pdfmaster.app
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
                never have access to your documents.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
