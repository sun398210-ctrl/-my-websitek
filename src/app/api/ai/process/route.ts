import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/security/rate-limit";
import { sanitizeTextInput } from "@/lib/security/validation";

type AiTask = "summarize" | "notes" | "chat" | "translate";

const MAX_INPUT_CHARS = 60000;

function buildPrompt(body: {
  task: AiTask;
  text: string;
  question?: string;
  targetLanguage?: string;
  style?: string;
  history?: { role: "user" | "assistant"; text: string }[];
}): string {
  switch (body.task) {
    case "summarize":
      return `Summarize the following PDF document clearly in Markdown (${body.style || "detailed"} style) with sections (Executive Overview, Key Takeaways with [Page N] citations, and Outline). Only state facts grounded in the supplied document.\n\nDOCUMENT:\n${body.text}`;
    case "notes":
      return `Convert the following PDF text into structured Cornell-style study notes with headings, key terms/definitions, bullet takeaways citing [Page N], and review questions in Markdown.\n\nDOCUMENT:\n${body.text}`;
    case "chat": {
      const historyBlock =
        body.history && body.history.length > 0
          ? `\nCONVERSATION HISTORY:\n${body.history
              .slice(-6)
              .map((h) => `${h.role === "user" ? "User" : "Assistant"}: ${h.text}`)
              .join("\n")}\n`
          : "";
      return `Answer the user's question accurately using ONLY the provided PDF passages. Cite page numbers when visible. If the passages do not contain the answer, state that clearly instead of guessing.${historyBlock}\nQUESTION: ${body.question || ""}\n\nPDF PASSAGES:\n${body.text}`;
    }
    case "translate":
      return `Translate the following document text faithfully into ${body.targetLanguage || "Spanish"}. Preserve paragraph breaks, headings, lists, and [Page N] markers without omitting information.\n\nDOCUMENT:\n${body.text}`;
  }
}

async function callGemini(apiKey: string, prompt: string): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2 },
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API returned ${res.status}: ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const out = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!out) throw new Error("Gemini API returned an empty response.");
  return out;
}

async function callOpenAi(apiKey: string, prompt: string): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a careful document processing assistant for PDF-Converter7. Only state facts grounded in the user's text.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API returned ${res.status}: ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const out = data.choices?.[0]?.message?.content;
  if (!out) throw new Error("OpenAI API returned an empty response.");
  return out;
}

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = await checkRateLimit("ai-process", ip, 30, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "AI processing rate limit exceeded. Please wait a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      task?: AiTask;
      text?: string;
      question?: string;
      targetLanguage?: string;
      style?: string;
      history?: { role: "user" | "assistant"; text: string }[];
      apiKey?: string;
    };

    if (
      body.task !== "summarize" &&
      body.task !== "notes" &&
      body.task !== "chat" &&
      body.task !== "translate"
    ) {
      return NextResponse.json(
        { ok: false, error: "Unsupported AI task." },
        { status: 400 }
      );
    }

    const cleanText = sanitizeTextInput(body.text ?? "", MAX_INPUT_CHARS);
    if (!cleanText) {
      return NextResponse.json(
        { ok: false, error: "Extracted document text cannot be empty." },
        { status: 400 }
      );
    }

    const userKey = body.apiKey?.trim();
    const geminiKey =
      (userKey && !userKey.startsWith("sk-") ? userKey : "") ||
      process.env.GEMINI_API_KEY?.trim() ||
      "";
    const openAiKey =
      (userKey && userKey.startsWith("sk-") ? userKey : "") ||
      process.env.OPENAI_API_KEY?.trim() ||
      "";

    if (!geminiKey && !openAiKey) {
      const errorMsg =
        body.task === "translate"
          ? "No Cloud AI API key is configured on this server (GEMINI_API_KEY or OPENAI_API_KEY). Enter your own free Gemini or OpenAI API key below, or use Chrome's built-in on-device Translator when supported."
          : "No Cloud AI API key is configured on this server (GEMINI_API_KEY or OPENAI_API_KEY). Use Local Mode for offline processing or enter your own API key in the tool panel.";
      return NextResponse.json(
        {
          ok: false,
          error: errorMsg,
        },
        { status: 501 }
      );
    }

    const cleanHistory = Array.isArray(body.history)
      ? body.history
          .filter(
            (h) =>
              (h?.role === "user" || h?.role === "assistant") &&
              typeof h?.text === "string"
          )
          .slice(-6)
          .map((h) => ({
            role: h.role,
            text: sanitizeTextInput(h.text, 1000),
          }))
      : undefined;

    const prompt = buildPrompt({
      task: body.task,
      text: cleanText,
      question: body.question ? sanitizeTextInput(body.question, 600) : undefined,
      targetLanguage: body.targetLanguage
        ? sanitizeTextInput(body.targetLanguage, 50)
        : undefined,
      style: body.style ? sanitizeTextInput(body.style, 30) : undefined,
      history: cleanHistory,
    });

    if (geminiKey) {
      const result = await callGemini(geminiKey, prompt);
      return NextResponse.json({ ok: true, result, provider: "Gemini" });
    }

    const result = await callOpenAi(openAiKey, prompt);
    return NextResponse.json({ ok: true, result, provider: "OpenAI" });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "AI processing request failed.",
      },
      { status: 502 }
    );
  }
}
