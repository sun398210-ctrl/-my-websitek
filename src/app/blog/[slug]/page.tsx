import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Sparkles,
} from "lucide-react";
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/blog";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
  OG_IMAGE_PATH,
  SITE_URL,
} from "@/lib/seo";
import { TOOLS } from "@/lib/tools";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.filter(
    (post) => post.slug !== "how-to-convert-pdf-to-word"
  ).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return {
      title: "Article Not Found",
    };
  }
  return buildPageMetadata({
    title: post.seoTitle,
    description: post.seoDescription,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription,
    image: `${SITE_URL}${OG_IMAGE_PATH}`,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Organization",
      name: "PDFMaster",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "PDFMaster",
      url: SITE_URL,
    },
  };

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.shortTitle, path: `/blog/${post.slug}` },
  ]);

  return (
    <div className="bg-gradient-to-b from-pink-50/70 via-purple-50/35 to-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
        >
          <Link href="/" className="hover:text-pink-600 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/blog" className="hover:text-pink-600 transition-colors">
            Blog
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-purple-700 truncate max-w-[260px] sm:max-w-none">
            {post.shortTitle}
          </span>
        </nav>

        {/* Article Header */}
        <header className="rounded-3xl border border-pink-100 bg-white p-6 sm:p-10 shadow-xs">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 px-3 py-1 font-bold text-purple-700">
              <BookOpen className="w-3.5 h-3.5 text-pink-600" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5 text-purple-500" />
              {post.readTime}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
              <Calendar className="w-3.5 h-3.5 text-pink-500" />
              Updated {post.updatedAt}
            </span>
          </div>

          <h1 className="mt-4 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            {post.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            {post.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/${post.relatedToolSlug}`}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-600 to-purple-600 px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              <Sparkles className="w-4 h-4" />
              Open {post.relatedToolName} Tool
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50/50 px-5 py-2.5 text-xs sm:text-sm font-semibold text-purple-700 hover:bg-purple-100/70 transition-colors"
            >
              All {TOOLS.length} PDF Tools
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Article Body */}
        <div className="mt-8 rounded-3xl border border-purple-100 bg-white p-6 sm:p-10 shadow-xs space-y-8">
          {/* Intro */}
          <div className="space-y-4 text-base leading-relaxed text-slate-700">
            {post.intro.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {/* Sections */}
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-3 pt-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
                <span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-pink-500 to-purple-600 shrink-0" />
                {section.heading}
              </h2>

              {section.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className="text-sm sm:text-base leading-relaxed text-slate-700"
                >
                  {p}
                </p>
              ))}

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 space-y-2.5 rounded-2xl border border-pink-100 bg-gradient-to-br from-pink-50/50 to-purple-50/40 p-4 sm:p-5">
                  {section.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0 mt-1" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Conclusion */}
          <section className="rounded-2xl border border-purple-200 bg-gradient-to-r from-pink-50/80 via-purple-50/70 to-pink-50/80 p-5 sm:p-6 space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-purple-900">
              Final Thoughts
            </h2>
            {post.conclusion.map((p, i) => (
              <p key={i} className="text-sm sm:text-base leading-relaxed text-slate-700">
                {p}
              </p>
            ))}
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={`/${post.relatedToolSlug}`}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-600 to-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
              >
                Try {post.relatedToolName} Free
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/faq"
                className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-white px-5 py-2.5 text-xs font-semibold text-purple-700 hover:bg-purple-50 transition-colors"
              >
                Read FAQ
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-white px-5 py-2.5 text-xs font-semibold text-purple-700 hover:bg-purple-50 transition-colors"
              >
                PDF Converter Home
              </Link>
            </div>
          </section>
        </div>

        {/* Quick Internal Links to All PDF Tools */}
        <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Try Our Free Online PDF Tools
          </h2>
          <div className="flex flex-wrap gap-2">
            {TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}`}
                className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 transition-colors"
              >
                {tool.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Related Blog Posts */}
        <section className="mt-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              More Helpful PDF Guides
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All {BLOG_POSTS.length} Guides
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {relatedPosts.map((rel) => (
              <Link
                key={rel.slug}
                href={`/blog/${rel.slug}`}
                className="group rounded-2xl border border-pink-100 bg-white p-5 shadow-2xs hover:border-purple-300 hover:shadow-md transition-all"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">
                  {rel.category}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-slate-900 group-hover:text-pink-600 transition-colors">
                  {rel.shortTitle}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                  {rel.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
