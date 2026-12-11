import type { Metadata } from "next";
import { LoginView } from "@/components/LoginView";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Login — Account Access",
  description:
    "Sign in to your PDFMaster Pro account or continue using all PDF converters free without signing up.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white px-4 py-14 sm:py-20">
      <LoginView />
    </div>
  );
}
