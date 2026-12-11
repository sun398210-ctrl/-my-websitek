import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PricingCards } from "@/components/PricingCards";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Pricing — Free & Pro Plans ($5/month Unlimited)",
  description:
    "Compare PDFMaster Free (2 files/day, no signup required) and Pro ($5/month unlimited conversions across all browser PDF tools).",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <div className="bg-gradient-to-b from-blue-50/50 via-white to-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3.5 py-1 text-xs font-semibold text-blue-700">
            <ShieldCheck className="w-3.5 h-3.5" />
            Simple, Honest Pricing
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            Start Free. Go Unlimited for <span className="text-blue-600">$5/mo</span>.
          </h1>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            Use PDFMaster free every day with zero signup, or unlock unlimited
            browser conversions with Pro.
          </p>
        </div>

        <PricingCards />

        {/* FAQ */}
        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="text-xl font-bold text-slate-900 text-center mb-6">
            Pricing Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "Do I need an account for the Free plan?",
                a: "No. Simply open any tool and convert up to 2 files per day right away without signing up.",
              },
              {
                q: "What changes when I upgrade to Pro ($5/month)?",
                a: "The 2 files/day cap is lifted completely so you can convert, merge, split, and compress unlimited PDFs every day.",
              },
              {
                q: "Are my documents uploaded to cloud servers on either plan?",
                a: "Never. Both Free and Pro process every file strictly inside your local browser.",
              },
            ].map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <h3 className="text-sm font-bold text-slate-900">{item.q}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/tools"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              Browse all 8 PDF converters →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
