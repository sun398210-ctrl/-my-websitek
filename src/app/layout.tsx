import { Analytics } from "@vercel/analytics/react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/AuthModal";
import { OG_IMAGE_PATH, SITE_NAME, SITE_URL } from "@/lib/seo";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a73e8",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: {
    google: "WOcxsu7QXrGvLFyN5MxqsfEH5uPDQIDUh7QAmzM9KeQ",
  },
  other: {
    "google-adsense-account": "ca-pub-5592778246694287",
  },
  title: {
    default: "Free Online PDF Converter — PDFMaster",
    template: "%s | PDFMaster",
  },
  description:
    "Free online PDF converter tool: convert PDF to Word, Word to PDF, JPG to PDF, PDF to JPG, PDF to Excel, Compress, Merge & Split PDFs in your browser.",
  keywords: [
    "PDF converter",
    "free online PDF converter",
    "PDF to Word",
    "Word to PDF",
    "JPG to PDF",
    "PDF to JPG",
    "Compress PDF",
    "Merge PDF",
    "Split PDF",
    "PDF to Excel",
    "PDFMaster",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_NAME,
    title: "Free Online PDF Converter — PDF to Word, JPG, Excel & More | PDFMaster",
    description:
      "Fast, private, 100% browser-based PDF converter suite. Convert PDF to Word, Word to PDF, JPG to PDF, PDF to JPG, PDF to Excel, Merge, Split, and Compress PDFs.",
    images: [
      {
        url: OG_IMAGE_PATH,
        width: 1200,
        height: 630,
        alt: "PDFMaster — Free Online PDF Converter Tools",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Online PDF Converter — PDF to Word, JPG, Excel & More | PDFMaster",
    description:
      "Convert, merge, split, and compress PDFs 100% locally in your browser with zero uploads or watermarks.",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <Script
          strategy="lazyOnload"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5592778246694287"
          crossOrigin="anonymous"
        />
        <AppProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <AuthModal />
        </AppProvider>
        <Analytics />
      </body>
    </html>
  );
}
