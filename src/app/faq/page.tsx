import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, HelpCircle, Lock, Sparkles, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ) — PDFMaster Help Center",
  description:
    "Find answers to common questions about PDFMaster: browser-only privacy, free daily limits, mobile support, PDF to Word, Merge, Split, and Compress PDF.",
  keywords: [
    "PDFMaster FAQ",
    "free pdf converter questions",
    "is PDFMaster safe",
    "browser pdf tools help",
  ],
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "PDFMaster FAQ — Everything You Need to Know",
    description:
      "Clear answers on privacy, file security, formats, mobile use, and free vs Pro limits on PDFMaster.",
    type: "website",
  },
};

const FAQ_GROUPS = [
  {
    category: "Privacy & Security",
    items: [
      {
        q: "Are my PDF or Word files uploaded to any server?",
        a: "No. Every PDFMaster tool runs 100% locally inside your web browser using JavaScript, HTML5 Canvas, pdf-lib, and Mozilla PDF.js. Your files never leave your computer or phone.",
      },
      {
        q: "Is PDFMaster safe for bank statements, resumes, and legal contracts?",
        a: "Yes. Because zero files are sent over the internet or saved on cloud storage, confidential contracts, ID cards, and tax forms stay strictly in your device memory until you close the tab.",
      },
      {
        q: "Does PDFMaster add watermarks to converted files?",
        a: "Never. Every Word (.docx), JPG, TXT, and PDF file created on PDFMaster is completely clean and free of watermarks.",
      },
    ],
  },
  {
    category: "Free Plan & Usage Limits",
    items: [
      {
        q: "Do I need to create an account or sign up?",
        a: "No account is needed for free daily conversions. You can open any of our 8 PDF tools right away and convert up to 2 files per day completely free.",
      },
      {
        q: "What does the Pro plan ($5/month) include?",
        a: "Pro removes the daily 2-file limit so you get unlimited daily conversions, unlimited Merge PDF and JPG to PDF queues, and batch workflows right in your browser.",
      },
      {
        q: "Where is my free daily counter stored?",
        a: "Your daily free counter is saved only inside your browser's localStorage on your own device—not in a remote tracking database.",
      },
    ],
  },
  {
    category: "Tools, Formats & Quality",
    items: [
      {
        q: "Which tools are available on PDFMaster?",
        a: "PDFMaster includes 8 essential tools: PDF to Word, Word to PDF, PDF to JPG, JPG to PDF, Merge PDF, Split PDF, Compress PDF, and PDF to Text.",
      },
      {
        q: "Can I use PDFMaster on my Android phone or iPhone?",
        a: "Yes. Every tool and guide on PDFMaster is mobile-friendly and works smoothly inside Chrome, Safari, Edge, and Firefox without installing any app.",
      },
      {
        q: "Why did my scanned PDF not turn into editable text in PDF to Word?",
        a: "Standard digital PDFs contain selectable text that converts cleanly to Word. If a PDF is a camera photo or flat image scan, it contains pixels rather than text characters. For camera photos, try JPG to PDF or Compress PDF.",
      },
      {
        q: "Can I merge PDFs and then compress the final file?",
        a: "Yes! First combine your documents using Merge PDF, download the result, and then run it through Compress PDF if you need a smaller file size for email or online forms.",
      },
    ],
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_GROUPS.flatMap((g) =>
      g.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      }))
    ),
  };

  return (
    <div className="bg-gradient-to-b from-pink-50/70 via-purple-50/40 to-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-purple-700 shadow-2xs">
            <HelpCircle className="w-3.5 h-3.5 text-pink-600" />
            Help Center &amp; FAQ
          </span>

          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
            Frequently Asked{" "}
            <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              Questions
            </span>
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Everything you need to know about converting, merging, splitting, and
            compressing PDFs safely inside your browser with PDFMaster.
          </p>
        </div>

        {/* Highlights Strip */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              icon: Lock,
              title: "100% Local Privacy",
              desc: "Files never leave your device memory.",
            },
            {
              icon: Zap,
              title: "No Signup Required",
              desc: "Start converting free in seconds.",
            },
            {
              icon: Sparkles,
              title: "Zero Watermarks",
              desc: "Clean PDF, DOCX, JPG, and TXT exports.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-pink-100 bg-white p-5 shadow-2xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 text-white">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h2>
                <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Grouped FAQs */}
        <div className="mt-12 space-y-10">
          {FAQ_GROUPS.map((group) => (
            <section key={group.category} className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-pink-600 to-purple-600" />
                {group.category}
              </h2>
              <div className="space-y-3.5">
                {group.items.map((item) => (
                  <div
                    key={item.q}
                    className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 shadow-2xs hover:border-pink-300 transition-colors"
                  >
                    <h3 className="text-base font-bold text-slate-900">{item.q}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-14 rounded-3xl bg-gradient-to-r from-pink-600 to-purple-600 p-7 sm:p-9 text-white shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              Still Have a Question?
            </h2>
            <p className="mt-1 text-sm text-pink-100">
              Browse our 11 step-by-step PDF tutorials or message our support team directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/blog"
              className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-purple-700 hover:bg-pink-50 transition-colors"
            >
              Read PDF Blog
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Contact Support
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
