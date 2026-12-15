import fs from "node:fs";
import path from "node:path";
import { BLOG_POSTS, type BlogPost } from "@/lib/blog";
import { INITIAL_KEYWORD_STRATEGY, type KeywordStrategyEntry } from "@/lib/keywords";
import { hashPassword, type PlanTier, type UserRole } from "@/lib/security/auth";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  plan: PlanTier;
  active: boolean;
  createdAt: string;
  lastLoginAt: string;
}

export type PublicUser = Omit<StoredUser, "passwordHash">;

export interface AnalyticsRecord {
  id: string;
  eventType:
    | "tool_view"
    | "file_upload"
    | "conversion_success"
    | "conversion_failed"
    | "download"
    | "blog_visit"
    | "blog_engagement";
  toolSlug?: string;
  blogSlug?: string;
  path?: string;
  fileSizeBytes?: number;
  durationMs?: number;
  errorMessage?: string;
  readSeconds?: number;
  timestamp: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  status: "new" | "reviewed";
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  freeDailyLimit: number;
  freeMaxFileMb: number;
  proMaxFileMb: number;
  gaMeasurementId: string;
  gtmId: string;
  bingVerificationCode: string;
  adsenseClientId: string;
  processingBackendUrl: string;
  maintenanceMode: boolean;
}

export interface AppStoreData {
  users: StoredUser[];
  posts: BlogPost[];
  keywords: KeywordStrategyEntry[];
  analytics: AnalyticsRecord[];
  contacts: ContactMessage[];
  settings: SiteSettings;
}

const STORE_KEY = "pdfc7:store:v1";
const LOCAL_STORE_PATH = path.join(process.cwd(), "data", "pdfc7-store.json");

function createSeedStore(): AppStoreData {
  return {
    users: [],
    posts: structuredClone(BLOG_POSTS),
    keywords: structuredClone(INITIAL_KEYWORD_STRATEGY),
    analytics: [],
    contacts: [],
    settings: {
      siteName: "PDF-Converter7",
      tagline: "Fast, Private Browser PDF Tools & Educational Guides",
      freeDailyLimit: 50,
      freeMaxFileMb: 25,
      proMaxFileMb: 150,
      gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
      gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
      bingVerificationCode: process.env.BING_SITE_VERIFICATION || "",
      adsenseClientId: "ca-pub-5592778246694287",
      processingBackendUrl: process.env.PDF_PROCESSING_BACKEND_URL || "",
      maintenanceMode: false,
    },
  };
}

let memoryStore: AppStoreData | null = null;

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) return { url, token };
  return null;
}

export function getPersistenceStatus(): {
  mode: "upstash-kv" | "local-file" | "memory-fallback";
  label: string;
} {
  if (getUpstashConfig()) {
    return { mode: "upstash-kv", label: "Upstash / Vercel KV Persistent Store" };
  }
  if (process.env.VERCEL !== "1" && process.env.NODE_ENV !== "production") {
    return { mode: "local-file", label: "Local File Store (data/pdfc7-store.json)" };
  }
  return {
    mode: "memory-fallback",
    label: "Seeded Memory Fallback (Connect UPSTASH_REDIS_REST_URL for multi-instance persistence)",
  };
}

function mergeSeedPosts(existingPosts: BlogPost[]): BlogPost[] {
  const bySlug = new Map(existingPosts.map((p) => [p.slug, p]));
  for (const seed of BLOG_POSTS) {
    if (!bySlug.has(seed.slug)) {
      bySlug.set(seed.slug, structuredClone(seed));
    }
  }
  return Array.from(bySlug.values());
}

export async function readStore(): Promise<AppStoreData> {
  const kv = getUpstashConfig();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(STORE_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const body = (await res.json()) as { result?: string | null };
        if (body.result) {
          const parsed = JSON.parse(body.result) as Partial<AppStoreData>;
          const seed = createSeedStore();
          return {
            users: parsed.users ?? seed.users,
            posts: mergeSeedPosts(parsed.posts ?? seed.posts),
            keywords: parsed.keywords ?? seed.keywords,
            analytics: parsed.analytics ?? [],
            contacts: parsed.contacts ?? [],
            settings: { ...seed.settings, ...(parsed.settings ?? {}) },
          };
        }
      }
    } catch {
      // Fall through to local/memory
    }
  }

  if (process.env.VERCEL !== "1") {
    try {
      if (fs.existsSync(LOCAL_STORE_PATH)) {
        const raw = fs.readFileSync(LOCAL_STORE_PATH, "utf8");
        const parsed = JSON.parse(raw) as Partial<AppStoreData>;
        const seed = createSeedStore();
        return {
          users: parsed.users ?? seed.users,
          posts: mergeSeedPosts(parsed.posts ?? seed.posts),
          keywords: parsed.keywords ?? seed.keywords,
          analytics: parsed.analytics ?? [],
          contacts: parsed.contacts ?? [],
          settings: { ...seed.settings, ...(parsed.settings ?? {}) },
        };
      }
    } catch {
      // Fall back to memory
    }
  }

  if (!memoryStore) {
    memoryStore = createSeedStore();
  }
  return memoryStore;
}

export async function writeStore(data: AppStoreData): Promise<void> {
  // Bound logs to keep store lightweight
  const bounded: AppStoreData = {
    ...data,
    analytics: data.analytics.slice(-5000),
    contacts: data.contacts.slice(-500),
  };

  memoryStore = bounded;

  const kv = getUpstashConfig();
  if (kv) {
    try {
      await fetch(`${kv.url}/set/${encodeURIComponent(STORE_KEY)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${kv.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(JSON.stringify(bounded)),
        cache: "no-store",
      });
      return;
    } catch {
      // Fall through
    }
  }

  if (process.env.VERCEL !== "1") {
    try {
      const dir = path.dirname(LOCAL_STORE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(bounded, null, 2), "utf8");
    } catch {
      // Read-only FS fallback already updated memoryStore
    }
  }
}

export function sanitizePublicUser(u: StoredUser): PublicUser {
  const { passwordHash: _omit, ...rest } = u;
  void _omit;
  return rest;
}

export async function findUserByEmail(email: string): Promise<StoredUser | undefined> {
  const store = await readStore();
  const normalized = email.trim().toLowerCase();
  return store.users.find((u) => u.email.toLowerCase() === normalized);
}

export async function hasAnyAdminAccount(): Promise<boolean> {
  if (
    process.env.ADMIN_EMAIL &&
    (process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH)
  ) {
    return true;
  }
  const store = await readStore();
  return store.users.some((u) => u.role === "admin");
}

export async function createAccount(input: {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  plan?: PlanTier;
}): Promise<PublicUser> {
  const store = await readStore();
  const normalizedEmail = input.email.trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error("An account with this email already exists.");
  }

  const now = new Date().toISOString();
  const user: StoredUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim() || normalizedEmail.split("@")[0],
    email: normalizedEmail,
    passwordHash: hashPassword(input.password),
    role: input.role ?? "user",
    plan: input.plan ?? "free",
    active: true,
    createdAt: now,
    lastLoginAt: now,
  };

  store.users.push(user);
  await writeStore(store);
  return sanitizePublicUser(user);
}
