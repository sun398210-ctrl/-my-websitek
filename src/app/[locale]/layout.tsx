import "../globals.css";
import { RootHtmlShell } from "@/components/RootHtmlShell";
import { loadLocaleMessages } from "@/i18n/load-messages";
import { DEFAULT_LOCALE, isSupportedLocale, type AppLocale } from "@/i18n/locales";

export {
  generateSharedRootMetadata as generateMetadata,
  sharedViewport as viewport,
} from "@/lib/root-metadata";

export default async function LocalizedRootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: rawLocale } = await params;
  const resolvedLocale: AppLocale = isSupportedLocale(rawLocale)
    ? rawLocale
    : DEFAULT_LOCALE;
  const messages = await loadLocaleMessages(resolvedLocale);

  return (
    <RootHtmlShell lang={resolvedLocale} initialMessages={messages}>
      {children}
    </RootHtmlShell>
  );
}
