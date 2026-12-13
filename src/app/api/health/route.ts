import { NextResponse } from "next/server";
import { getPersistenceStatus, readStore } from "@/lib/db/store";
import { isAuthSecretConfigured } from "@/lib/security/auth";

export async function GET() {
  const persistence = getPersistenceStatus();
  const store = await readStore();

  return NextResponse.json({
    ok: true,
    brand: store.settings.siteName,
    persistenceMode: persistence.mode,
    persistenceLabel: persistence.label,
    authSecretConfigured: isAuthSecretConfigured(),
    cloudAiConfigured: Boolean(
      process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY
    ),
    processingBackendConfigured: Boolean(
      store.settings.processingBackendUrl || process.env.PDF_PROCESSING_BACKEND_URL
    ),
    timestamp: new Date().toISOString(),
  });
}
