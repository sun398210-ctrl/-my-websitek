"use client";

import React, { useEffect, useState } from "react";
import {
  Bot,
  Download,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import {
  askPdfQuestion,
  indexPdfPagesForChat,
  type PdfChunk,
} from "@/lib/pdf-engine/ai-nlp";
import { triggerBlobDownload } from "@/lib/pdf-engine/run-tool";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  citations?: { pageNumber: number; excerpt: string }[];
  engineUsed?: string;
}

export function ChatWithPdfWorkspace({ file }: { file: File }) {
  const [chunks, setChunks] = useState<PdfChunk[]>([]);
  const [stats, setStats] = useState<{ pageCount: number; wordCount: number }>({
    pageCount: 0,
    wordCount: 0,
  });
  const [indexing, setIndexing] = useState(true);
  const [indexError, setIndexError] = useState("");

  const [engine, setEngine] = useState<"local" | "cloud">("local");
  const [cloudConsent, setCloudConsent] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function indexDoc() {
      setIndexing(true);
      setIndexError("");
      try {
        const res = await indexPdfPagesForChat(file);
        if (cancelled) return;
        setChunks(res.chunks);
        setStats({ pageCount: res.pageCount, wordCount: res.wordCount });
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            text:
              res.chunks.length > 0
                ? `Indexed ${res.pageCount} page(s) (${res.wordCount.toLocaleString()} words, ${res.chunks.length} passage chunks). Ask anything about "${file.name}" below!`
                : "No selectable text was found in this PDF. Run scanned files through OCR PDF first.",
          },
        ]);
      } catch (err) {
        if (!cancelled) {
          setIndexError(err instanceof Error ? err.message : "Failed to index PDF.");
        }
      } finally {
        if (!cancelled) setIndexing(false);
      }
    }
    void indexDoc();
    return () => {
      cancelled = true;
    };
  }, [file]);

  const sendQuestion = async (promptText?: string) => {
    const q = (promptText ?? question).trim();
    if (!q || asking) return;

    if (engine === "cloud" && !cloudConsent) {
      setMessages((prev) => [
        ...prev,
        {
          id: `consent-${Date.now()}`,
          role: "assistant",
          text: "Please check the Cloud AI consent box above before sending document passages over HTTPS, or switch back to Local BM25 (Offline).",
        },
      ]);
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q,
    };
    const priorHistory = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) setQuestion("");
    setAsking(true);

    try {
      const res = await askPdfQuestion(chunks, q, {
        engine,
        cloudConsent: engine === "cloud" ? cloudConsent : undefined,
        history: priorHistory,
        apiKey: apiKey.trim() || undefined,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: res.answer,
          citations: res.citations,
          engineUsed: res.engineUsed,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text:
            err instanceof Error
              ? err.message
              : "Could not answer this question.",
        },
      ]);
    } finally {
      setAsking(false);
    }
  };

  const exportTranscript = () => {
    const md = messages
      .map((m) => `### ${m.role === "user" ? "Question" : "Answer"}\n${m.text}`)
      .join("\n\n---\n\n");
    triggerBlobDownload(
      new Blob([md], { type: "text/markdown;charset=utf-8" }),
      `${file.name.replace(/\.pdf$/i, "")}-qa.md`
    );
  };

  if (indexing) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
        Indexing PDF pages locally for instant Q&amp;A...
      </div>
    );
  }

  if (indexError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
        {indexError}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs">
        <span className="font-semibold text-slate-600 dark:text-slate-300">
          Indexed {stats.pageCount} pages · {stats.wordCount.toLocaleString()} words · {chunks.length} chunks
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEngine("local")}
            className={`rounded-lg px-2.5 py-1 font-semibold cursor-pointer ${
              engine === "local"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            Local BM25 (Offline)
          </button>
          <button
            type="button"
            onClick={() => setEngine("cloud")}
            className={`rounded-lg px-2.5 py-1 font-semibold cursor-pointer ${
              engine === "cloud"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            Cloud LLM Mode
          </button>
          {messages.length > 1 && (
            <button
              type="button"
              onClick={exportTranscript}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Q&amp;A
            </button>
          )}
        </div>
      </div>

      {engine === "cloud" && (
        <div className="rounded-xl border border-cyan-200 dark:border-cyan-800 bg-cyan-50/60 dark:bg-cyan-950/30 p-3 space-y-2 text-xs">
          <label className="flex items-start gap-2 font-semibold text-cyan-950 dark:text-cyan-100 cursor-pointer">
            <input
              type="checkbox"
              checked={cloudConsent}
              onChange={(e) => setCloudConsent(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-cyan-600" />
              I consent to sending matching document excerpts over HTTPS to Cloud AI for this Q&amp;A session.
            </span>
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Optional: Paste your own Gemini/OpenAI API key (not stored)"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs text-slate-900 dark:text-white"
          />
        </div>
      )}

      {/* Suggested Starter Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {[
          "What are the main findings or numbers?",
          "Summarize the key sections and dates",
          "What action items or recommendations appear?",
        ].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void sendQuestion(prompt)}
            className="inline-flex items-center gap-1 rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/40 px-3 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="max-h-96 overflow-y-auto space-y-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.role === "assistant" && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              }`}
            >
              {msg.text}
              {msg.engineUsed && (
                <div className="mt-1.5 text-[10px] font-semibold opacity-70">
                  Source: {msg.engineUsed}
                </div>
              )}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-700 space-y-1">
                  <div className="flex flex-wrap gap-1.5">
                    {msg.citations.map((c, idx) => (
                      <span
                        key={idx}
                        title={c.excerpt}
                        className="rounded-md bg-white dark:bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                      >
                        Page {c.pageNumber}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {msg.role === "user" && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                <UserIcon className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        {asking && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            Searching document passages...
          </div>
        )}
      </div>

      {/* Question Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about this PDF..."
          className="flex-1 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={asking || !question.trim()}
          className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Ask
        </button>
      </form>
    </div>
  );
}
