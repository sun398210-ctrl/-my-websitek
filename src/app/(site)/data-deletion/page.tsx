import React from "react";
import Link from "next/link";
import { ChevronRight, Home, Trash2 } from "lucide-react";
import { buildBreadcrumbSchema, buildPageMetadata, SUPPORT_EMAIL } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Data Deletion & Document Retention Policy",
  description:
    "Clear explanation of how PDF-Converter7 processes documents locally in RAM, temporary memory cleanup, AI payload handling, and account deletion requests.",
  path: "/data-deletion",
});

export default function DataDeletionPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Data Deletion", path: "/data-deletion" },
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-10 shadow-xs space-y-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href="/" className="inline-flex items-center gap-1 hover:text-blue-600">
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Data Deletion Information
          </span>
        </nav>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Data Deletion &amp; Retention Transparency
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verified Document Lifecycle Disclosures
            </p>
          </div>
        </div>

        <div className="space-y-5 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. Document Files Processed Locally
          </h2>
          <p>
            For core PDF tools (Merge, Split, Compress, Word/Excel/PPT/JPG/PNG
            conversions, Edit PDF, Sign PDF, Protect/Unlock PDF, Redact PDF, AcroForm
            Filler, and Local OCR), no uploaded documents ever reach our web server. File
            bytes live strictly inside browser RAM while your tab is open and are purged
            automatically when you click <strong>Clear</strong>, navigate away, or close
            the browser tab.
          </p>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            2. Optional Cloud AI Requests (`/api/ai/process`)
          </h2>
          <p>
            When you explicitly select Cloud LLM Mode in AI tools or translate text through
            our server endpoint, only extracted text snippets (up to 60 KB) are transmitted
            over TLS to process your request in memory. PDF-Converter7 does not save
            uploaded documents, prompts, or responses to persistent database storage. Note
            that third-party model API providers (Google Gemini / OpenAI, if enabled via API
            key) handle transient inference traffic according to their respective API data
            retention policies.
          </p>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3. Deleting Browser State, Accounts &amp; Support Messages
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Instant local wipe:</strong> Signing out via the Navbar clears your
              authentication cookie, and clearing site data in browser settings immediately
              deletes <code>localStorage</code> theme and counter preferences.
            </li>
            <li>
              <strong>Account &amp; contact removal:</strong> Email{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-blue-600 dark:text-blue-400 font-semibold underline"
              >
                {SUPPORT_EMAIL}
              </a>{" "}
              with your registered email address or send a request through our{" "}
              <Link href="/contact" className="text-blue-600 dark:text-blue-400 underline">
                Contact form
              </Link>{" "}
              to permanently remove account records or inquiry logs.
            </li>
          </ul>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            4. Verification, Response Timeline &amp; User Rights
          </h2>
          <p>
            Whether you are covered under the European Union General Data Protection
            Regulation (GDPR), the California Consumer Privacy Act (CCPA), or other regional
            data protection laws, you have the right to request confirmation of what account
            metadata exists and to request full erasure. Because we do not maintain any cloud
            archive of uploaded PDF documents, deletion requests apply specifically to optional
            user profile credentials (email and hashed password), contact form messages, and
            server-side analytics counters.
          </p>
          <p>
            Once we receive your deletion request from the registered email address or via our{" "}
            <Link href="/contact" className="text-blue-600 dark:text-blue-400 underline">
              Contact Support
            </Link>{" "}
            form, we verify ownership and permanently purge associated database entries within
            7 business days. Please note that if you never created an optional account, no
            personal account profile exists on our servers—simply clear browser site storage
            locally to erase theme, language, and daily counter state instantly.
          </p>
        </div>
      </div>
    </div>
  );
}
