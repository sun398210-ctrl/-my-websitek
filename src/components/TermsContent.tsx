import React from "react";
import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/seo";

export function TermsContent() {
  return (
    <div className="space-y-7 text-slate-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
      <section className="space-y-2.5">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing or using <strong>PDF-Converter7</strong> (
          <code>https://pdf-converter7.vercel.app</code>), you agree to these Terms of
          Service and our{" "}
          <Link href="/privacy-policy" className="text-blue-600 dark:text-blue-400 underline">
            Privacy Policy
          </Link>
          . If you do not agree, please discontinue use of the service.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          2. Lawful &amp; Authorized Document Use Only
        </h2>
        <p>
          You represent that you own or hold proper legal authorization for all PDFs,
          Office files, images, and passwords processed through PDF-Converter7. Tools such
          as <strong>Unlock PDF</strong> strictly require you to hold legal authority and
          supply the valid password; attempting to circumvent third-party access controls
          or DRM restrictions without authorization is strictly prohibited.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          3. Electronic Signatures, Redaction &amp; AI Output Verification
        </h2>
        <p>
          While PDF-Converter7 employs trusted libraries (<code>pdf-lib</code>,{" "}
          <code>PDF.js</code>, <code>QPDF</code>, <code>Tesseract.js</code>) and provides
          irreversible raster redaction workflows, it is your responsibility to inspect
          every converted, redacted, signed, encrypted, OCR&apos;d, or AI-translated
          output before submitting documents for legal, tax, medical, or regulatory filings.
          For regulated deeds or qualified certificate mandates, verify whether PKCS#7
          hardware-token signing is required by your recipient.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          4. Accounts, Free Tier Limits &amp; Pro Plan Preview
        </h2>
        <p>
          Core browser tools work without creating an account under fair daily client-side
          usage guidelines. Optional user accounts allow saving plan preferences. Paid
          billing checkout is currently disabled until a verified payment gateway is enabled;
          the Pro Preview tier demonstrates higher processing and batch workflows without
          charging your card.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          5. Disclaimer of Warranties &amp; Limitation of Liability
        </h2>
        <p>
          PDF-Converter7 tools are provided &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo;. Always retain backups of original source files prior to batch
          editing, compression, encryption, or redaction. To the maximum extent permitted
          by law, PDF-Converter7 disclaims liability for incidental data loss or downstream
          formatting variances in complex proprietary PDFs.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          6. Contact
        </h2>
        <p>
          Questions regarding these Terms may be sent to{" "}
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
