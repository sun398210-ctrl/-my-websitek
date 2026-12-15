import type { Metadata } from "next";
import { AccountDashboardClient } from "@/components/AccountDashboardClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "User Account Dashboard & Workspace Settings",
  description:
    "View your PDF-Converter7 plan status, daily conversion quota, theme preference, and account profile.",
  path: "/account",
  noIndex: true,
});

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <AccountDashboardClient />
    </div>
  );
}
