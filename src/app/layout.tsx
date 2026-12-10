import { Analytics } from "@vercel/analytics/react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/contexts/AppContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthModal } from "@/components/AuthModal";
import Script from "next/script"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a73e8",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://pdf-converter7.vercel.app"),
  verification: {
    google: "WOcxsu7QXrGvLFyN5MxqsfEH5uPDQIDUh7QAmzM9KeQ",
  },
  other: {
  "google-adsense-account": "ca-pub-5592778246694287",
},
  title: {
    default: "PDFMaster — Convert PDF in Seconds | Free Online PDF Tools",
    template: "%s | PDFMaster",
  },
  description:
    "Convert PDF to Word, Word to PDF, PDF to JPG, JPG to PDF, Merge, Split, Compress, and extract PDF Text instantly inside your browser. No uploads, no signup needed.",
  keywords: [
    "PDF converter",
    "PDF to Word",
    "Word to PDF",
    "PDF to JPG",
    "JPG to PDF",
    "Merge PDF",
    "Split PDF",
    "Compress PDF",
    "PDF to Text",
    "PDFMaster",
  ],
  openGraph: {
    type: "website",
    siteName: "PDFMaster",
    title: "PDFMaster — Convert PDF in Seconds",
    description:
      "Fast, private, 100% browser-based PDF converter suite. Convert, merge, split, and compress PDFs with zero server uploads.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">
       <Script
  async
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
