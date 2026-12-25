import "./globals.css";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404 — Page Not Found | PDF-Converter7",
  description: "The requested page could not be found on PDF-Converter7.",
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col items-center justify-center bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 px-4 py-16 text-center">
        <Image
          src="/brand-icon.png"
          alt="PDF-Converter7"
          width={56}
          height={56}
          className="mb-4 h-14 w-14 rounded-2xl shadow-sm"
        />
        <span className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
          404 · Page Not Found
        </span>
        <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold">
          Page Not Found
        </h1>
        <p className="mt-3 max-w-md text-sm sm:text-base text-slate-600">
          The page you are looking for does not exist on PDF-Converter7.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white"
          >
            Return Home
          </Link>
          <Link
            href="/tools"
            className="rounded-full border border-slate-300 px-6 py-2.5 text-sm font-bold text-slate-800"
          >
            All 46 PDF Tools
          </Link>
        </div>
      </body>
    </html>
  );
}
