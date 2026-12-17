import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import { AdSenseScript } from "@/components/AdSenseScript";
import { AuthModal } from "@/components/AuthModal";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { AppProvider } from "@/contexts/AppContext";
import { I18nProvider } from "@/i18n/I18nProvider";
import { DEFAULT_LOCALE, isRtlLocale, type AppLocale } from "@/i18n/locales";
import { enMessages, type AppMessages } from "@/i18n/messages/en";
import { readStore } from "@/lib/db/store";
import { buildOrganizationSchema, buildWebSiteSchema } from "@/lib/seo";

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('pdfc7_theme');
    var dark = saved === 'dark' || (!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export async function RootHtmlShell({
  children,
  lang = DEFAULT_LOCALE,
  initialMessages = enMessages,
}: {
  children: React.ReactNode;
  lang?: AppLocale;
  initialMessages?: AppMessages;
}) {
  const store = await readStore();
  const gaId =
    store.settings.gaMeasurementId || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
  const gtmId = store.settings.gtmId || process.env.NEXT_PUBLIC_GTM_ID || "";
  const adsenseId =
    store.settings.adsenseClientId || "ca-pub-5592778246694287";

  const orgSchema = buildOrganizationSchema();
  const siteSchema = buildWebSiteSchema();
  const dir = isRtlLocale(lang) ? "rtl" : "ltr";

  return (
    <html lang={lang} dir={dir} suppressHydrationWarning className="h-full antialiased">
      {/* eslint-disable-next-line @next/next/no-head-element */}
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
        <AdSenseScript adsenseId={adsenseId} />

        {gaId && /^G-[A-Z0-9]+$/i.test(gaId) && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
            <Script
  strategy="afterInteractive"
  async
  src="https://bauval.org/21/ad886174e9fb61dca9743a7a4211cb68"/>
<div id="container-ad886174e9fb61dca9743a7a4211cb68"></div>
<Script strategy="afterInteractive" data-cfasync="false" src="https://bauval.org/14/6a9f7701e92b52dd6230118af76ab5dc" />
          </>
          
        )}

        {gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId) && (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
        )}

        <I18nProvider initialLocale={lang} initialMessages={initialMessages}>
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
