import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  outputFileTracingIncludes: {
    "/blog/**": ["./src/data/localized-blogs/**"],
    "/[locale]/blog/**": ["./src/data/localized-blogs/**"],
    "/sitemap.xml": ["./src/data/localized-blogs/**"],
  },
  turbopack: {
    resolveAlias: {
      fs: {
        browser: "./src/lib/empty-module.ts",
      },
      path: {
        browser: "./src/lib/empty-module.ts",
      },
      crypto: {
        browser: "./src/lib/empty-module.ts",
      },
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      {
        source: "/pdf-editor-free",
        destination: "/edit-pdf",
        permanent: true,
      },
      {
        source: "/password-protect-pdf",
        destination: "/protect-pdf",
        permanent: true,
      },
      {
        source: "/remove-password",
        destination: "/unlock-pdf",
        permanent: true,
      },
      {
        source: "/optimize-pdf",
        destination: "/compress-pdf",
        permanent: true,
      },
      {
        source: "/reduce-pdf-file-size",
        destination: "/compress-pdf",
        permanent: true,
      },
      {
        source: "/add-digital-signature",
        destination: "/sign-pdf",
        permanent: true,
      },
      {
        source: "/ask-questions-about-pdf",
        destination: "/chat-with-pdf",
        permanent: true,
      },
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/terms",
        destination: "/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/tools/:slug",
        destination: "/:slug",
        permanent: true,
      },
      {
        source: "/en/blog",
        destination: "/blog",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        source: "/(admin|account|login)(.*)",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/images/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/(standard_fonts|tesseract)/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/(pdf\\.worker\\.min\\.mjs|qpdf\\.wasm)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/api/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, max-age=0",
          },
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
