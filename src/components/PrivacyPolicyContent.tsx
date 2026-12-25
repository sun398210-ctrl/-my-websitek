import React from "react";
import Link from "next/link";
import { Lock, ServerOff, ShieldCheck } from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/seo";

export function PrivacyPolicyContent() {
  return (
    <div className="space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
      <section className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/40 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Privacy-First Summary (Honest &amp; Verifiable)
            </h2>
            <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
              All 42 local PDF tools on <strong>PDF-Converter7</strong> (conversion,
              organization, compression, editing, form filling, password encryption/decryption,
              digital signing, irreversible raster redaction, and offline OCR/table/metadata
              analysis) execute strictly inside your web browser&apos;s local RAM, while our 4
              hybrid AI tools default to local offline processing with optional cloud AI over HTTPS
              only when chosen—46 tools total. Local files are never transmitted to or archived on
              PDF-Converter7 servers.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          1. How Uploaded Documents Are Handled
        </h2>
        <p>
          When you select or drop a file into any local tool on{" "}
          <strong>PDF-Converter7</strong>, your browser reads bytes directly from your
          device via standard HTML5 File APIs and processes them in JavaScript and
          WebAssembly (<code>pdf-lib</code>, <code>PDF.js</code>,{" "}
          <code>Tesseract.js</code>, <code>QPDF</code>). Once you close or refresh the
          browser tab, temporary in-memory buffers are discarded by the browser runtime.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
              <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Local Browser Mode
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              PDFs, Word, Excel, PowerPoint, JPG, PNG, and passwords entered in Protect
              or Unlock PDF stay strictly in local tab memory—zero network upload occurs.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
              <ServerOff className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              Optional Hybrid AI &amp; Translation Mode
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              In AI PDF Summarizer, Chat With PDF, PDF to Notes, and PDF Translator, if you
              explicitly switch from Local Offline Mode to Cloud LLM Mode (or invoke cloud
              translation), extracted text excerpts are sent over HTTPS to{" "}
              <code>/api/ai/process</code> to fulfill that single request and are not saved
              to disk afterward.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          2. Account Data, Preferences &amp; Contact Messages
        </h2>
        <p>
          If you optionally create a user account, we store your display name, email
          address, plan status (<code>free</code> or <code>pro</code>), and a salted{" "}
          <code>scrypt</code> cryptographic password hash. Passwords are never stored in
          plaintext. When you submit the Contact form, your name, email, and message text
          are stored so our support team can respond.
        </p>
        <p>
          Client-side UI preferences (Light/Dark theme and local daily conversion quota
          counters) are stored locally in your browser&apos;s <code>localStorage</code>.
          Signed-in authentication uses an <code>HttpOnly</code>, <code>SameSite=Lax</code>{" "}
          session cookie. See our{" "}
          <Link href="/cookie-policy" className="text-blue-600 dark:text-blue-400 underline">
            Cookie Policy
          </Link>{" "}
          and{" "}
          <Link href="/data-deletion" className="text-blue-600 dark:text-blue-400 underline">
            Data Deletion Guide
          </Link>{" "}
          for complete details.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          3. Privacy-Conscious Analytics &amp; Advertising
        </h2>
        <p>
          PDF-Converter7 records aggregate tool event metrics (such as tool page visits,
          conversion success/failure counts, and article read engagement) without storing
          user document contents or uploaded filenames inside analytics logs. We also run
          Vercel Analytics, Google AdSense (publisher ID{" "}
          <code>ca-pub-5592778246694287</code>), and an in-page Adsterra native banner ad
          unit on public routes (auth, account, and admin pages stay ad-free). Pop-up
          social-bar overlays and adult ad categories are not enabled. Third-party ad
          networks may read standard browser signals or set cookies according to their own
          privacy policies; where configured, optional Google Analytics 4 telemetry
          respects standard browser consent and ad settings.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          4. Your Rights &amp; Contact
        </h2>
        <p>
          You may clear local browser storage at any time or request deletion of an account
          or contact inquiry by emailing{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-semibold text-blue-600 dark:text-blue-400 underline"
          >
            {SUPPORT_EMAIL}
          </a>{" "}
          or via our{" "}
          <Link href="/contact" className="text-blue-600 dark:text-blue-400 underline">
            Contact Us
          </Link>{" "}
          page.
        </p>
      </section>
    </div>
  );
}
