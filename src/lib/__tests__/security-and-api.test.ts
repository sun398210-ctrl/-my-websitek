import { describe, expect, it } from "vitest";
import { POST as contactPost } from "@/app/api/contact/route";
import { POST as aiProcessPost } from "@/app/api/ai/process/route";
import { GET as adminOverviewGet } from "@/app/api/admin/overview/route";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/security/auth";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  generateTempFileId,
  inspectMagicBytes,
  isValidHttpUrl,
  sanitizeFilename,
  sanitizeTextInput,
} from "@/lib/security/validation";

describe("Security Validation, Auth, Rate Limiting & API Guards", () => {
  it("validates file magic bytes and rejects empty or spoofed PDF signatures", () => {
    const empty = inspectMagicBytes(new Uint8Array(), "empty.pdf");
    expect(empty.valid).toBe(false);

    const spoofed = inspectMagicBytes(
      new TextEncoder().encode("<html>Not a PDF</html>"),
      "spoof.pdf"
    );
    expect(spoofed.valid).toBe(false);

    const validPdf = inspectMagicBytes(
      new TextEncoder().encode("%PDF-1.7\n..."),
      "invoice.pdf"
    );
    expect(validPdf.valid).toBe(true);
    expect(validPdf.detectedKind).toBe("pdf");

    const validPng = inspectMagicBytes(
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      "shot.png"
    );
    expect(validPng.valid).toBe(true);
    expect(validPng.detectedKind).toBe("png");
  });

  it("sanitizes filenames, control characters, URLs, and creates unique temp file IDs", () => {
    expect(sanitizeFilename("../../../etc/passwd?a=1")).not.toContain("/");
    expect(sanitizeTextInput("Hello\u0000\u0007World", 20)).toBe("HelloWorld");
    expect(isValidHttpUrl("https://pdf-converter7.vercel.app")).toBe(true);
    expect(isValidHttpUrl("javascript:alert(1)")).toBe(false);

    const idA = generateTempFileId("pdf");
    const idB = generateTempFileId("pdf");
    expect(idA).not.toBe(idB);
    expect(idA.endsWith(".pdf")).toBe(true);
  });

  it("hashes passwords with scrypt and signs/verifies HMAC session tokens securely", () => {
    const hash = hashPassword("StrongPass#2026");
    expect(hash).toContain(":");
    expect(verifyPassword("StrongPass#2026", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);

    const token = signSessionToken({
      userId: "u_123",
      email: "admin@pdf-converter7.vercel.app",
      name: "Admin",
      role: "admin",
      plan: "pro",
    });

    const verified = verifySessionToken(token);
    expect(verified?.userId).toBe("u_123");
    expect(verified?.role).toBe("admin");

    // Tamper signature -> must reject
    const [payload] = token.split(".");
    expect(verifySessionToken(`${payload}.tampered_sig`)).toBeNull();

    // Expired token -> must reject
    const expired = signSessionToken(
      { userId: "u_1", email: "a@b.com", name: "A", role: "user", plan: "free" },
      -1000
    );
    expect(verifySessionToken(expired)).toBeNull();
  });

  it("enforces sliding-window rate limits per bucket/IP", async () => {
    const key = `test-${Date.now()}-${Math.random()}`;
    const r1 = await checkRateLimit("vitest-bucket", key, 2, 60000);
    const r2 = await checkRateLimit("vitest-bucket", key, 2, 60000);
    const r3 = await checkRateLimit("vitest-bucket", key, 2, 60000);

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);
  });

  it("protects admin endpoints with 401 when unauthenticated", async () => {
    const res = await adminOverviewGet();
    expect(res.status).toBe(401);
  });

  it("validates contact inputs cleanly and ignores honeypot spam", async () => {
    const badReq = new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.10" },
      body: JSON.stringify({ name: "A", email: "bad", message: "hi" }),
    });
    const badRes = await contactPost(badReq);
    expect(badRes.status).toBe(400);

    const spamReq = new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.11" },
      body: JSON.stringify({
        name: "Bot",
        email: "bot@spam.example",
        message: "Buy links!",
        website: "https://spam.example",
      }),
    });
    const spamRes = await contactPost(spamReq);
    const spamJson = (await spamRes.json()) as { ok: boolean; id: string };
    expect(spamRes.status).toBe(200);
    expect(spamJson.id).toBe("ignored");
  });

  it("validates AI endpoint tasks and returns honest 501 when no server API key is set", async () => {
    const origGem = process.env.GEMINI_API_KEY;
    const origOpenAi = process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    try {
      const invalidReq = new Request("http://localhost/api/ai/process", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.21" },
        body: JSON.stringify({ task: "unknown", text: "Hello" }),
      });
      const invalidRes = await aiProcessPost(invalidReq);
      expect(invalidRes.status).toBe(400);

      const noKeyReq = new Request("http://localhost/api/ai/process", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.22" },
        body: JSON.stringify({ task: "translate", text: "Hello world", targetLanguage: "Spanish" }),
      });
      const noKeyRes = await aiProcessPost(noKeyReq);
      expect(noKeyRes.status).toBe(501);
    } finally {
      if (origGem !== undefined) process.env.GEMINI_API_KEY = origGem;
      if (origOpenAi !== undefined) process.env.OPENAI_API_KEY = origOpenAi;
    }
  });
});
