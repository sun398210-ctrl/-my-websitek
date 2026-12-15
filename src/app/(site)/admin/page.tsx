import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { hasAnyAdminAccount } from "@/lib/db/store";
import { getServerSession } from "@/lib/security/auth";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Console — CMS, SEO Analytics & Settings",
  description:
    "Protected administrator console for PDF-Converter7 blog publishing, keyword research, analytics, users, and site settings.",
  path: "/admin",
  noIndex: true,
});

export default async function AdminPage() {
  const session = await getServerSession();
  const hasAdmin = await hasAnyAdminAccount();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <AdminDashboardClient
        initialIsAdmin={session?.role === "admin"}
        initialAdminEmail={session?.role === "admin" ? session.email : null}
        hasAdminAccount={hasAdmin}
      />
    </div>
  );
}
