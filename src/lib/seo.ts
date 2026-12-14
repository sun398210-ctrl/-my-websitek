import type { Metadata } from "next";

export const SITE_URL = "https://pdf-converter7.vercel.app";
export const SITE_NAME = "PDF-Converter7";
export const OG_IMAGE_PATH = "/og-image.png";
export const SUPPORT_EMAIL = "support@pdf-converter7.vercel.app";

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
}

export function formatSeoTitle(rawTitle: string, absoluteTitle = false): {
  titleField: Metadata["title"];
  renderedTitle: string;
} {
  const clean = rawTitle.trim();
  const suffix = ` | ${SITE_NAME}`;
  if (absoluteTitle) {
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
    },
    openGraph: {
      type,
      url: canonicalPath,
      siteName: SITE_NAME,
      locale: "en_US",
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
    logo: `${SITE_URL}${OG_IMAGE_PATH}`,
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
  imagePath?: string;
}) {
  const fullUrl = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const fullImage = imagePath.startsWith("http")
    ? imagePath
    : `${SITE_URL}${imagePath}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    image: fullImage,
    url: fullUrl,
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
      "@type": "Person",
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
