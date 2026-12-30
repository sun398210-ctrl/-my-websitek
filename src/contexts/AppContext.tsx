"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import type { ToolSlug } from "@/lib/tools";

export type PlanTier = "free" | "pro";
export type UserRole = "user" | "editor" | "admin";
export type ThemeMode = "light" | "dark";

export interface AppUser {
  id?: string;
  email: string;
  name: string;
  role: UserRole;
  plan?: PlanTier;
}

interface PersistedAppState {
  plan: PlanTier;
  user: AppUser | null;
  usageDate: string;
  conversionsUsedToday: number;
  dailyLimit: number;
  freeMaxFileMb: number;
  proMaxFileMb: number;
  hasAdminAccount: boolean;
}

interface AppContextValue {
  user: AppUser | null;
  plan: PlanTier;
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  dailyLimit: number;
  maxFileMb: number;
  conversionsUsedToday: number;
  remainingFree: number;
  canConvert: boolean;
  hasAdminAccount: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  loginUser: (email: string, name?: string, preferredPlan?: PlanTier) => void;
  loginWithPassword: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  registerAccount: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  logoutServer: () => Promise<void>;
  refreshServerSession: () => Promise<void>;
  upgradeToProDemo: () => void;
  downgradeToFree: () => void;
  recordConversion: () => void;
  resetDailyQuota: () => void;
  stagedFiles: File[];
  stagedToolSlug: ToolSlug | null;
  stageFilesForTool: (files: File[], targetSlug?: ToolSlug | null) => void;
  clearStagedFiles: () => void;
  hydrated: boolean;
}

const STORAGE_KEY = "pdfc7_state_v1";
const THEME_STORAGE_KEY = "pdfc7_theme";
export const FREE_DAILY_LIMIT = 50;

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DEFAULT_PERSISTED_STATE: PersistedAppState = {
  plan: "free",
  user: null,
  usageDate: "",
  conversionsUsedToday: 0,
  dailyLimit: FREE_DAILY_LIMIT,
  freeMaxFileMb: 25,
  proMaxFileMb: 150,
  hasAdminAccount: false,
};

let clientSnapshot: PersistedAppState = DEFAULT_PERSISTED_STATE;
let clientInitialized = false;
let clientHydrated = false;
let clientTheme: ThemeMode = "light";
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const l of listeners) l();
}

function readFromLocalStorage(): PersistedAppState {
  const today = getTodayKey();
  if (typeof window === "undefined") {
    return { ...DEFAULT_PERSISTED_STATE, usageDate: today };
  }

  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem("pdfmaster_state_v1");
    if (!raw) {
      return { ...DEFAULT_PERSISTED_STATE, usageDate: today };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    const isSameDay = parsed.usageDate === today;
    return {
      plan: parsed.plan === "pro" ? "pro" : "free",
      user: parsed.user
        ? {
            id: parsed.user.id,
            email: parsed.user.email,
            name: parsed.user.name,
            role: parsed.user.role ?? "user",
            plan: parsed.user.plan,
          }
        : null,
      usageDate: today,
      conversionsUsedToday: isSameDay
        ? Math.max(0, Number(parsed.conversionsUsedToday) || 0)
        : 0,
      dailyLimit: Math.max(Number(parsed.dailyLimit) || FREE_DAILY_LIMIT, FREE_DAILY_LIMIT),
      freeMaxFileMb: parsed.freeMaxFileMb || 25,
      proMaxFileMb: parsed.proMaxFileMb || 150,
      hasAdminAccount: Boolean(parsed.hasAdminAccount),
    };
  } catch {
    return { ...DEFAULT_PERSISTED_STATE, usageDate: today };
  }
}

function ensureClientInit(): PersistedAppState {
  if (typeof window !== "undefined" && !clientInitialized) {
    clientInitialized = true;
    clientSnapshot = readFromLocalStorage();
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        clientTheme = savedTheme;
      } else if (
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        clientTheme = "dark";
      }
      document.documentElement.classList.toggle("dark", clientTheme === "dark");
    } catch {
      // Ignore storage access errors
    }
  }
  return clientSnapshot;
}

function writeStoreState(next: PersistedAppState) {
  clientInitialized = true;
  clientSnapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  notifyListeners();
}

function subscribeStore(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getClientSnapshot(): PersistedAppState {
  return ensureClientInit();
}

function getServerSnapshot(): PersistedAppState {
  return DEFAULT_PERSISTED_STATE;
}

function getClientHydrated(): boolean {
  return clientHydrated;
}

function getServerHydrated(): boolean {
  return false;
}

function getClientTheme(): ThemeMode {
  ensureClientInit();
  return clientTheme;
}

function getServerTheme(): ThemeMode {
  return "light";
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const store = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    subscribeStore,
    getClientHydrated,
    getServerHydrated
  );
  const theme = useSyncExternalStore(
    subscribeStore,
    getClientTheme,
    getServerTheme
  );

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [stagedToolSlug, setStagedToolSlug] = useState<ToolSlug | null>(null);

  const refreshServerSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        authenticated: boolean;
        user: AppUser | null;
        hasAdminAccount?: boolean;
        limits?: {
          freeDailyLimit?: number;
          freeMaxFileMb?: number;
          proMaxFileMb?: number;
        };
      };

      const cur = ensureClientInit();
      const nextLimits = {
        dailyLimit: data.limits?.freeDailyLimit ?? cur.dailyLimit,
        freeMaxFileMb: data.limits?.freeMaxFileMb ?? cur.freeMaxFileMb,
        proMaxFileMb: data.limits?.proMaxFileMb ?? cur.proMaxFileMb,
        hasAdminAccount: Boolean(data.hasAdminAccount),
      };

      if (data.authenticated && data.user) {
        writeStoreState({
          ...cur,
          ...nextLimits,
          user: data.user,
          plan: data.user.plan === "pro" || data.user.role === "admin" ? "pro" : cur.plan,
        });
      } else {
        writeStoreState({
          ...cur,
          ...nextLimits,
          user: cur.user?.id && cur.user.id !== "demo-local" ? null : cur.user,
        });
      }
    } catch {
      // Offline / static preview fallback cleanly keeps local state
    }
  }, []);

  useEffect(() => {
    ensureClientInit();
    if (!clientHydrated) {
      clientHydrated = true;
      notifyListeners();
    }
    void refreshServerSession();
  }, [refreshServerSession]);

  const setTheme = useCallback((next: ThemeMode) => {
    clientTheme = next;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage error
      }
      document.documentElement.classList.toggle("dark", next === "dark");
    }
    notifyListeners();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(clientTheme === "dark" ? "light" : "dark");
  }, [setTheme]);

  const loginUser = useCallback(
    (email: string, name?: string, preferredPlan?: PlanTier) => {
      const cleanEmail = email.trim();
      if (!cleanEmail) return;
      const displayName =
        (name && name.trim()) ||
        cleanEmail.split("@")[0].replace(/[._-]+/g, " ");
      const cur = ensureClientInit();
      const nextPlan: PlanTier = preferredPlan ?? cur.plan;
      writeStoreState({
        ...cur,
        plan: nextPlan,
        user: {
          id: "demo-local",
          email: cleanEmail,
          name: displayName,
          role: "user",
          plan: nextPlan,
        },
      });
    },
    []
  );

  const loginWithPassword = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string; role?: UserRole }> => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          user?: AppUser;
        };
        if (!res.ok || !data.ok || !data.user) {
          return { ok: false, error: data.error || "Sign-in failed." };
        }
        const cur = ensureClientInit();
        writeStoreState({
          ...cur,
          user: data.user,
          plan:
            data.user.plan === "pro" || data.user.role === "admin"
              ? "pro"
              : "free",
        });
        return { ok: true, role: data.user.role };
      } catch {
        return { ok: false, error: "Network error during sign-in." };
      }
    },
    []
  );

  const registerAccount = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          user?: AppUser;
        };
        if (!res.ok || !data.ok || !data.user) {
          return { ok: false, error: data.error || "Registration failed." };
        }
        const cur = ensureClientInit();
        writeStoreState({
          ...cur,
          user: data.user,
          plan: data.user.plan === "pro" ? "pro" : "free",
        });
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error during registration." };
      }
    },
    []
  );

  const logoutServer = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors on logout
    }
    const cur = ensureClientInit();
    writeStoreState({
      ...cur,
      user: null,
      plan: "free",
    });
  }, []);

  const logout = useCallback(() => {
    void logoutServer();
  }, [logoutServer]);

  const upgradeToProDemo = useCallback(() => {
    const cur = ensureClientInit();
    writeStoreState({
      ...cur,
      plan: "pro",
      user: cur.user
        ? { ...cur.user, plan: "pro" }
        : {
            id: "demo-local",
            email: "pro-preview@pdf-converter7.local",
            name: "PDF-Converter7 User",
            role: "user",
            plan: "pro",
          },
    });
    if (cur.user?.id && cur.user.id !== "demo-local" && cur.user.id !== "env-admin") {
      void fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "pro" }),
      }).catch(() => {});
    }
  }, []);

  const downgradeToFree = useCallback(() => {
    const cur = ensureClientInit();
    writeStoreState({
      ...cur,
      plan: "free",
      user: cur.user ? { ...cur.user, plan: "free" } : null,
    });
    if (cur.user?.id && cur.user.id !== "demo-local" && cur.user.id !== "env-admin") {
      void fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "free" }),
      }).catch(() => {});
    }
  }, []);

  const recordConversion = useCallback(() => {
    const cur = ensureClientInit();
    const today = getTodayKey();
    const currentCount = cur.usageDate === today ? cur.conversionsUsedToday : 0;
    writeStoreState({
      ...cur,
      usageDate: today,
      conversionsUsedToday: currentCount + 1,
    });
  }, []);

  const resetDailyQuota = useCallback(() => {
    const cur = ensureClientInit();
    writeStoreState({
      ...cur,
      usageDate: getTodayKey(),
      conversionsUsedToday: 0,
    });
  }, []);

  const stageFilesForTool = useCallback(
    (files: File[], targetSlug?: ToolSlug | null) => {
      setStagedFiles(files);
      setStagedToolSlug(targetSlug ?? null);
    },
    []
  );

  const clearStagedFiles = useCallback(() => {
    setStagedFiles([]);
    setStagedToolSlug(null);
  }, []);

  const today = hydrated ? getTodayKey() : "";
  const usedToday =
    hydrated && store.usageDate === today ? store.conversionsUsedToday : 0;
  const remainingFree = Math.max(0, store.dailyLimit - usedToday);
  // Every tool, HD/Ultra setting, and batch feature is 100% free for all visitors.
  const canConvert = true;
  const maxFileMb = Math.max(store.freeMaxFileMb, store.proMaxFileMb);

  return (
    <AppContext.Provider
      value={{
        user: store.user,
        plan: store.plan,
        theme,
        setTheme,
        toggleTheme,
        dailyLimit: store.dailyLimit,
        maxFileMb,
        conversionsUsedToday: usedToday,
        remainingFree,
        canConvert,
        hasAdminAccount: store.hasAdminAccount,
        authModalOpen,
        setAuthModalOpen,
        loginUser,
        loginWithPassword,
        registerAccount,
        logout,
        logoutServer,
        refreshServerSession,
        upgradeToProDemo,
        downgradeToFree,
        recordConversion,
        resetDailyQuota,
        stagedFiles,
        stagedToolSlug,
        stageFilesForTool,
        clearStagedFiles,
        hydrated,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside <AppProvider>");
  }
  return ctx;
}

export const useAppContext = useApp;
