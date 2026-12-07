import type { Metadata } from "next";
import { LoginView } from "@/components/LoginView";

export const metadata: Metadata = {
  title: "Login — PDFMaster Account",
  description:
    "Sign in to your PDFMaster Pro account or continue using all 8 PDF converters free without signing up.",
};

export default function LoginPage() {
  return (
    <div className="bg-gradient-to-b from-blue-50/40 via-white to-white px-4 py-14 sm:py-20">
      <LoginView />
    </div>
  );
}
