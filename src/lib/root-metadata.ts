import type { Metadata, Viewport } from "next";
import { readStore } from "@/lib/db/store";
import { OG_IMAGE_PATH, SITE_NAME, SITE_URL } from "@/lib/seo";

export const sharedViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2563eb" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export async function generateSharedRootMetadata(): Promise<Metadata> {
  const store = await readStore();
  const bingCode =
    store.settings.bingVerificationCode || process.env.BING_SITE_VERIFICATION || "";
  const adsenseClient =
    store.settings.adsenseClientId || "ca-pub-5592778246694287";

  return {
    metadataBase: new URL(SITE_URL),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
        { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
      shortcut: "/favicon.ico",
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
    verification: {
      google: "WOcxsu7QXrGvLFyN5MxqsfEH5uPDQIDUh7QAmzM9KeQ",
      yandex: "39ef55640864e619",
      ...(bingCode ? { other: { "msvalidate.01": bingCode } } : {}),
    },
    other: {
      "google-adsense-account": adsenseClient,
    },
    title: {
      default: "PDF-Converter7 — Free Online PDF Tools & Converter",
      template: `%s | ${SITE_NAME}`,
    },
    description:
      "Fast, private browser PDF tools: convert PDF to Word, Excel, JPG, PNG, merge, split, compress, edit, sign, OCR, and protect PDFs with zero watermarks.",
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
        "46 working PDF conversion, organization, compression, editing, security, OCR, and AI tools running right in your browser.",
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
