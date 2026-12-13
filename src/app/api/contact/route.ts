import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/db/store";
import { checkRateLimit, extractClientIp } from "@/lib/security/rate-limit";
import { sanitizeTextInput } from "@/lib/security/validation";

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = await checkRateLimit("contact-submit", ip, 5, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many messages sent recently. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      message?: string;
      website?: string;
    };

    // Basic anti-spam honeypot check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: "ignored" });
    }

    const name = sanitizeTextInput(body.name ?? "", 120);
    const email = sanitizeTextInput(body.email ?? "", 160).toLowerCase();
    const message = sanitizeTextInput(body.message ?? "", 4000);

    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Please provide your name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        { ok: false, error: "Please write a message of at least 10 characters." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const entry = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      message,
      createdAt: new Date().toISOString(),
      status: "new" as const,
    };

    store.contacts.push(entry);
    await writeStore(store);

    return NextResponse.json({
      ok: true,
      id: entry.id,
      message: "Message received securely. Thank you for contacting PDF-Converter7.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
