import type { Metadata } from "next";
import type { AppLocale } from "@/i18n/locales";

export const SITE_URL = "https://pdf-converter7.vercel.app";
export const SITE_NAME = "PDF-Converter7";
export const OG_IMAGE_PATH = "/og-image.png";
export const SUPPORT_EMAIL = "support@pdf-converter7.vercel.app";

const OG_LOCALE_MAP: Record<AppLocale, string> = {
  en: "en_US",
  es: "es_ES",
  fr: "fr_FR",
  de: "de_DE",
  it: "it_IT",
  pt: "pt_BR",
  nl: "nl_NL",
  ru: "ru_RU",
  ar: "ar_SA",
  zh: "zh_CN",
  ja: "ja_JP",
  ko: "ko_KR",
  hi: "hi_IN",
  tr: "tr_TR",
  pl: "pl_PL",
  id: "id_ID",
  th: "th_TH",
  vi: "vi_VN",
  sv: "sv_SE",
  ca: "ca_ES",
  bg: "bg_BG",
  el: "el_GR",
  uk: "uk_UA",
  ms: "ms_MY",
  cs: "cs_CZ",
  ur: "ur_PK",
};

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
  absoluteTitle?: boolean;
  imagePath?: string;
  imageAlt?: string;
  locale?: AppLocale;
  languageAlternates?: Record<string, string>;
}

export function formatSeoTitle(rawTitle: string, absoluteTitle = false): {
  titleField: Metadata["title"];
  renderedTitle: string;
} {
  const clean = rawTitle.trim();
  const suffix = ` | ${SITE_NAME}`;
  if (absoluteTitle || /pdf-converter7/i.test(clean)) {
    const finalTitle = clean.length <= 60 ? clean : `${clean.slice(0, 57).trimEnd()}...`;
    return { titleField: { absolute: finalTitle }, renderedTitle: finalTitle };
  }
  if (clean.length + suffix.length <= 60) {
    return { titleField: clean, renderedTitle: `${clean}${suffix}` };
  }
  const finalAbsolute = clean.length <= 60 ? clean : `${clean.slice(0, 57).trimEnd()}...`;
  return { titleField: { absolute: finalAbsolute }, renderedTitle: finalAbsolute };
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  type = "website",
  publishedTime,
  modifiedTime,
  noIndex = false,
  absoluteTitle = false,
  imagePath = OG_IMAGE_PATH,
  imageAlt,
  locale = "en",
  languageAlternates,
}: PageMetadataOptions): Metadata {
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const { titleField, renderedTitle } = formatSeoTitle(title, absoluteTitle);
  const resolvedAlt = imageAlt || renderedTitle;

  return {
    title: titleField,
    description,
    keywords,
    alternates: {
      canonical: canonicalPath,
      ...(languageAlternates ? { languages: languageAlternates } : {}),
    },
    openGraph: {
      type,
      url: canonicalPath,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[locale] || "en_US",
      title: renderedTitle,
      description,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: imagePath,
          width: 1200,
          height: 630,
          alt: resolvedAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: renderedTitle,
      description,
      images: [imagePath],
    },
    robots: noIndex
      ? {
          index: false,
          follow: true,
        }
      : {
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

export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon-512.png`,
    email: SUPPORT_EMAIL,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SUPPORT_EMAIL,
      url: `${SITE_URL}/contact`,
    },
  };
}

export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "en",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/tools?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildWebApplicationSchema({
  name,
  description,
  path,
  featureList,
}: {
  name: string;
  description: string;
  path: string;
  featureList?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": ["WebApplication", "SoftwareApplication"],
    name,
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (Windows, macOS, Linux, Android, iOS)",
    browserRequirements: "Requires JavaScript and HTML5 support",
    inLanguage: "en",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    ...(featureList ? { featureList } : {}),
    description,
  };
}

export function buildBlogPostingSchema({
  title,
  description,
  path,
  publishedTime,
  modifiedTime,
  authorName,
  authorUrl,
  keywords,
  category,
  wordCount,
  imagePath = OG_IMAGE_PATH,
  inLanguage = "en",
}: {
  title: string;
  description: string;
  path: string;
  publishedTime: string;
  modifiedTime: string;
  authorName: string;
  authorUrl?: string;
  keywords?: string[];
  category?: string;
  wordCount?: number;
  imagePath?: string | string[];
  inLanguage?: string;
}) {
  const fullUrl = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const rawImages = Array.isArray(imagePath) ? imagePath : [imagePath];
  const resolvedImages = rawImages
    .filter(Boolean)
    .map((img) => (img.startsWith("http") ? img : `${SITE_URL}${img}`));

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    image: resolvedImages.length === 1 ? resolvedImages[0] : resolvedImages,
    url: fullUrl,
    inLanguage,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": fullUrl,
    },
    datePublished: publishedTime,
    dateModified: modifiedTime,
    ...(category ? { articleSection: category } : {}),
    ...(keywords && keywords.length > 0 ? { keywords: keywords.join(", ") } : {}),
    ...(wordCount ? { wordCount } : {}),
    author: {
      "@type": /desk|team/i.test(authorName) ? "Organization" : "Person",
      name: authorName,
      url: authorUrl || `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}${OG_IMAGE_PATH}`,
      },
    },
  };
}

export function buildHowToSchema({
  name,
  description,
  steps,
}: {
  name: string;
  description: string;
  steps: { title: string; detail: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    step: steps.map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: s.title,
      text: s.detail,
    })),
  };
}

export function buildFaqSchema(
  items: { question: string; answer: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbSchema(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}
