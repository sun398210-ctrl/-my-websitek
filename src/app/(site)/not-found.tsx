import Link from "next/link";

export default function SiteNotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <span className="rounded-full bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300">
        404 · Page Not Found
      </span>
      <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
        We couldn&apos;t find that PDF page
      </h1>
      <p className="mt-3 max-w-md text-sm sm:text-base text-slate-600 dark:text-slate-400">
        The link may have moved or the URL might contain a typo. Browse all 46 working tools
        or return to the homepage below.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
        >
          Back to Homepage
        </Link>
        <Link
          href="/tools"
          className="rounded-full border border-slate-300 dark:border-slate-700 px-6 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Browse All 46 Tools
        </Link>
      </div>
    </div>
  );
}
