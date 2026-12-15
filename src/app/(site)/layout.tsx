import "../globals.css";
import { RootHtmlShell } from "@/components/RootHtmlShell";
import { enMessages } from "@/i18n/messages/en";

export {
  generateSharedRootMetadata as generateMetadata,
  sharedViewport as viewport,
} from "@/lib/root-metadata";

export default async function SiteRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <RootHtmlShell lang="en" initialMessages={enMessages}>
      {children}
    </RootHtmlShell>
  );
}
