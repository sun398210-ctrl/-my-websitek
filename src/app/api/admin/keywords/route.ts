import { NextResponse } from "next/server";
import type { KeywordStrategyEntry } from "@/lib/keywords";
import { readStore, writeStore } from "@/lib/db/store";
import { requireAdminSession } from "@/lib/security/admin-guard";
import { sanitizeTextInput } from "@/lib/security/validation";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  const store = await readStore();
  return NextResponse.json({ ok: true, keywords: store.keywords });
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<KeywordStrategyEntry>;
    const keyword = sanitizeTextInput(body.keyword ?? "", 120);
    if (!keyword) {
      return NextResponse.json(
        { ok: false, error: "Keyword is required." },
        { status: 400 }
      );
    }

    const entry: KeywordStrategyEntry = {
      id: `kw_${Date.now()}`,
      keyword,
      ownerDailyEstimate:
        typeof body.ownerDailyEstimate === "number" ? body.ownerDailyEstimate : null,
      estimatedMonthlyRange: sanitizeTextInput(
        body.estimatedMonthlyRange ?? "Research pending (verify via Keyword Planner / GSC)",
        120
      ),
      volumeNote: sanitizeTextInput(
        body.volumeNote ?? "Unverified topic entry added via Admin Keyword Research.",
        260
      ),
      searchIntent: body.searchIntent ?? "Informational / How-To",
      locationLanguage: sanitizeTextInput(body.locationLanguage ?? "Global / English", 100),
      trendDirection: body.trendDirection ?? "Rising",
      keywordDifficulty: sanitizeTextInput(body.keywordDifficulty ?? "Unassessed", 80),
      primarySecondaryKeywords: Array.isArray(body.primarySecondaryKeywords)
        ? body.primarySecondaryKeywords.map((k) => sanitizeTextInput(String(k), 60))
        : [keyword],
      longTailOpportunities: Array.isArray(body.longTailOpportunities)
        ? body.longTailOpportunities.map((k) => sanitizeTextInput(String(k), 120))
        : [],
      relatedQuestions: Array.isArray(body.relatedQuestions)
        ? body.relatedQuestions.map((k) => sanitizeTextInput(String(k), 160))
        : [],
      competitorObservations: sanitizeTextInput(body.competitorObservations ?? "", 300),
      targetToolPath: sanitizeTextInput(body.targetToolPath ?? "/tools", 120),
      targetBlogPath: sanitizeTextInput(body.targetBlogPath ?? "/blog", 120),
      suggestedArticleTitle: sanitizeTextInput(
        body.suggestedArticleTitle ?? `${keyword}: Complete Online Guide`,
        180
      ),
      researchSource: sanitizeTextInput(
        body.researchSource ?? "Google Trends / Manual SEO Research",
        120
      ),
      lastUpdated: new Date().toISOString().slice(0, 10),
      isTrendingTopic: Boolean(body.isTrendingTopic ?? true),
    };

    const store = await readStore();
    store.keywords.unshift(entry);
    await writeStore(store);

    return NextResponse.json({ ok: true, keyword: entry });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid keyword entry." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminSession();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json()) as Partial<KeywordStrategyEntry> & { id?: string };
    if (!body.id) {
      return NextResponse.json({ ok: false, error: "Keyword id is required." }, { status: 400 });
    }

    const store = await readStore();
    const idx = store.keywords.findIndex((k) => k.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ ok: false, error: "Keyword entry not found." }, { status: 404 });
    }

    const prev = store.keywords[idx];
    store.keywords[idx] = {
      ...prev,
      estimatedMonthlyRange:
        body.estimatedMonthlyRange !== undefined
          ? sanitizeTextInput(body.estimatedMonthlyRange, 120)
          : prev.estimatedMonthlyRange,
      keywordDifficulty:
        body.keywordDifficulty !== undefined
          ? sanitizeTextInput(body.keywordDifficulty, 80)
          : prev.keywordDifficulty,
      trendDirection: body.trendDirection ?? prev.trendDirection,
      suggestedArticleTitle:
        body.suggestedArticleTitle !== undefined
          ? sanitizeTextInput(body.suggestedArticleTitle, 180)
          : prev.suggestedArticleTitle,
      researchSource:
        body.researchSource !== undefined
          ? sanitizeTextInput(body.researchSource, 120)
          : prev.researchSource,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };

    await writeStore(store);
    return NextResponse.json({ ok: true, keyword: store.keywords[idx] });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid update." }, { status: 400 });
  }
}
