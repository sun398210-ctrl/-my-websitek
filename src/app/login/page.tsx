import type { Metadata } from "next";
import { LoginView } from "@/components/LoginView";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign In or Create Account",
  description:
    "Sign in to your PDF-Converter7 account, manage plan settings, or continue using all 44 free PDF tools without registering.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-14 sm:py-20 px-4">
      <LoginView />
    </div>
  );
}
