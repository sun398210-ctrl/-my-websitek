import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";

export function PrivacyPolicyContent() {
  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white">
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700">
          <ShieldCheck className="w-3.5 h-3.5" />
          Privacy Policy
        </div>

        <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Privacy Policy — Your Documents Never Leave Your Device
        </h1>
        <p className="mt-2 text-xs font-medium text-slate-500">
          Last updated: December 11, 2026 · Website:{" "}
          <Link href="/" className="text-blue-600 hover:underline">
            https://pdf-converter7.vercel.app
          </Link>
        </p>

        <div className="mt-8 space-y-8 text-sm sm:text-base leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              1. We Do Not Collect, Store, or Share User Files
            </h2>
            <p>
              At PDFMaster (<strong>https://pdf-converter7.vercel.app</strong>),
              your privacy is our top priority. We do{" "}
              <strong>not collect, store, view, or share user files</strong>{" "}
              under any circumstances. All PDF conversion, merging, splitting,
              and compression happens{" "}
              <strong>100% locally inside your own web browser</strong> using
              client-side technologies (JavaScript, HTML5 Canvas,{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                pdf-lib
              </code>
              , and{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                pdfjs-dist
              </code>
              ). Your documents never leave your computer or mobile phone.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              2. Google Analytics &amp; Advertising Cookies
            </h2>
            <p>
              We do not track personal document activity. We use only basic{" "}
              <strong>Google Analytics</strong> (alongside Vercel Web Analytics)
              for aggregate website traffic measurement, and{" "}
              <strong>Google AdSense</strong> to keep our free PDF tools
              supported. These services may use cookies or similar technologies
              to understand basic traffic and serve relevant ads.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm">
              <li>
                Third-party vendors, including Google, use cookies to serve ads
                based on a user&apos;s prior visits to this website or other
                websites on the internet.
              </li>
              <li>
                Google&apos;s use of advertising cookies enables it and its
                partners to serve ads to users based on their visit to our site
                and/or other sites.
              </li>
              <li>
                You may opt out of personalized advertising at any time by
                visiting{" "}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Google Ads Settings
                </a>{" "}
                or disabling cookies in your browser settings.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              3. Local Browser Storage &amp; No Signup Required
            </h2>
            <p>
              You do not need to create an account or share personal details to
              use our free PDF tools. To track the optional Free plan daily
              allowance or preferences, minimal state may be stored locally in
              your browser&apos;s{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                localStorage
              </code>
              , which you can clear anytime from your browser settings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              4. Contact Information
            </h2>
            <p>
              If you have any questions about this Privacy Policy, cookies, or
              how our browser-based PDF converter works, please contact us:
            </p>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5 text-sm">
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  Email:{" "}
                  <a
                    href="mailto:support@pdf-converter7.vercel.app"
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    support@pdf-converter7.vercel.app
                  </a>
                </span>
              </div>
              <div>
                Contact Form:{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  https://pdf-converter7.vercel.app/contact
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
