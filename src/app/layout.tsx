import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import { I18nProvider } from "@/i18n/I18nProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/AuthModal";
import { readStore } from "@/lib/db/store";
import {
  buildOrganizationSchema,
  buildWebSiteSchema,
  OG_IMAGE_PATH,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2563eb" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const store = await readStore();
  const bingCode =
    store.settings.bingVerificationCode || process.env.BING_SITE_VERIFICATION || "";
  const adsenseClient =
    store.settings.adsenseClientId || "ca-pub-5592778246694287";

  return {
    metadataBase: new URL(SITE_URL),
    verification: {
      google: "WOcxsu7QXrGvLFyN5MxqsfEH5uPDQIDUh7QAmzM9KeQ",
      ...(bingCode ? { other: { "msvalidate.01": bingCode } } : {}),
    },
    other: {
      "google-adsense-account": adsenseClient,
    },
    title: {
      default:
        "PDF-Converter7 — 44+ Free Online PDF Tools, Converter, Editor & AI Guides",
      template: `%s | ${SITE_NAME}`,
    },
    description:
      "Fast, private browser-based PDF tools: convert PDF to Word, Excel, PowerPoint, JPG, PNG, merge, split, compress, edit, sign, OCR, protect, unlock, and translate PDFs cleanly with zero watermarks.",
    keywords: [
      "PDF Converter",
      "PDF-Converter7",
      "PDF to Word",
      "Merge PDF",
      "Compress PDF",
      "Word to PDF",
      "Edit PDF Online",
      "PDF to Excel",
      "Split PDF",
      "OCR PDF",
      "Sign PDF Online",
      "Protect PDF",
    ],
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: SITE_URL,
      siteName: SITE_NAME,
      title: "PDF-Converter7 — Fast, Private PDF Converter & Editor Platform",
      description:
        "44+ working PDF conversion, organization, compression, editing, security, OCR, and AI tools running right in your browser.",
      images: [
        {
          url: OG_IMAGE_PATH,
          width: 1200,
          height: 630,
          alt: "PDF-Converter7 Free Online PDF Tools Platform",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "PDF-Converter7 — Free Browser PDF Tools",
      description:
        "Convert, merge, split, compress, edit, OCR, protect, and sign PDFs locally inside your browser.",
      images: [OG_IMAGE_PATH],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('pdfc7_theme');
    var dark = saved === 'dark' || (!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const store = await readStore();
  const gaId =
    store.settings.gaMeasurementId || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
  const gtmId = store.settings.gtmId || process.env.NEXT_PUBLIC_GTM_ID || "";
  const adsenseId =
    store.settings.adsenseClientId || "ca-pub-5592778246694287";

  const orgSchema = buildOrganizationSchema();
  const siteSchema = buildWebSiteSchema();

  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <Script
          strategy="lazyOnload"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
            adsenseId
          )}`}
          crossOrigin="anonymous"
        />

        {gaId && /^G-[A-Z0-9]+$/i.test(gaId) && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}

        {gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId) && (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
        )}

        <I18nProvider>
          <AppProvider>
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
            <AuthModal />
          </AppProvider>
        </I18nProvider>
        <Analytics />
      </body>
    </html>
  );
}
