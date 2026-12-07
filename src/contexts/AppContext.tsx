"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";

export type PlanTier = "free" | "pro";

export interface DemoUser {
  name: string;
  email: string;
}

interface StoredState {
  plan: PlanTier;
  user: DemoUser | null;
  usageDate: string;
  dailyUsed: number;
}

const STORAGE_KEY = "pdfmaster_state_v1";
const STORAGE_EVENT = "pdfmaster_state_change";
export const FREE_DAILY_LIMIT = 2;

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DEFAULT_SERVER_SNAPSHOT: StoredState = {
  plan: "free",
  user: null,
  usageDate: "",
  dailyUsed: 0,
};

let cachedRaw: string | null = null;
let cachedParsed: StoredState = DEFAULT_SERVER_SNAPSHOT;

function getStorageSnapshot(): StoredState {
  if (typeof window === "undefined") return DEFAULT_SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = DEFAULT_SERVER_SNAPSHOT;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    const today = getTodayKey();
    cachedParsed = {
      plan: parsed.plan === "pro" ? "pro" : "free",
      user: parsed.user ?? null,
      usageDate: today,
      dailyUsed:
        parsed.usageDate === today && typeof parsed.dailyUsed === "number"
          ? parsed.dailyUsed
          : 0,
    };
    return cachedParsed;
  } catch {
    return DEFAULT_SERVER_SNAPSHOT;
  }
}

function getServerSnapshot(): StoredState {
  return DEFAULT_SERVER_SNAPSHOT;
}

function subscribeStorage(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(STORAGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(STORAGE_EVENT, handler);
  };
}

function subscribeHydrated(): () => void {
  return () => {};
}

function writeStoredState(next: StoredState) {
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Storage unavailable in private browsing
  }
}

interface AppContextValue {
  stagedFiles: File[];
  setStagedFiles: (files: File[]) => void;
  clearStagedFiles: () => void;
  plan: PlanTier;
  user: DemoUser | null;
  dailyUsed: number;
  dailyLimit: number;
  remainingFree: number;
  canConvert: boolean;
  recordConversion: () => void;
  loginUser: (email: string, name?: string, plan?: PlanTier) => void;
  upgradeToProDemo: () => void;
  downgradeToFree: () => void;
  resetDailyQuota: () => void;
  logout: () => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  hydrated: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [stagedFiles, setStagedFilesState] = useState<File[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);

  const hydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );
  const stored = useSyncExternalStore(
    subscribeStorage,
    getStorageSnapshot,
    getServerSnapshot
  );

  const setStagedFiles = useCallback((files: File[]) => {
    setStagedFilesState(files);
  }, []);

  const clearStagedFiles = useCallback(() => {
    setStagedFilesState([]);
  }, []);

  const recordConversion = useCallback(() => {
    const current = getStorageSnapshot();
    if (current.plan === "pro") return;
    const today = getTodayKey();
    const nextUsed = (current.usageDate === today ? current.dailyUsed : 0) + 1;
    writeStoredState({
      ...current,
      usageDate: today,
      dailyUsed: nextUsed,
    });
  }, []);

  const loginUser = useCallback(
    (email: string, name?: string, nextPlan?: PlanTier) => {
      const current = getStorageSnapshot();
      const resolvedName =
        name?.trim() ||
        email.split("@")[0].replace(/[._-]+/g, " ") ||
        "PDFMaster User";
      writeStoredState({
        ...current,
        user: { name: resolvedName, email: email.trim() },
        plan: nextPlan ?? current.plan,
        usageDate: getTodayKey(),
      });
      setAuthModalOpen(false);
    },
    []
  );

  const upgradeToProDemo = useCallback(() => {
    const current = getStorageSnapshot();
    writeStoredState({
      ...current,
      plan: "pro",
      usageDate: getTodayKey(),
    });
  }, []);

  const downgradeToFree = useCallback(() => {
    const current = getStorageSnapshot();
    writeStoredState({
      ...current,
      plan: "free",
      usageDate: getTodayKey(),
    });
  }, []);

  const resetDailyQuota = useCallback(() => {
    const current = getStorageSnapshot();
    writeStoredState({
      ...current,
      usageDate: getTodayKey(),
      dailyUsed: 0,
    });
  }, []);

  const logout = useCallback(() => {
    const current = getStorageSnapshot();
    writeStoredState({
      ...current,
      user: null,
      plan: "free",
      usageDate: getTodayKey(),
    });
  }, []);

  const remainingFree = Math.max(0, FREE_DAILY_LIMIT - stored.dailyUsed);
  const canConvert = stored.plan === "pro" || remainingFree > 0;

  return (
    <AppContext.Provider
      value={{
        stagedFiles,
        setStagedFiles,
        clearStagedFiles,
        plan: stored.plan,
        user: stored.user,
        dailyUsed: stored.dailyUsed,
        dailyLimit: FREE_DAILY_LIMIT,
        remainingFree,
        canConvert,
        recordConversion,
        loginUser,
        upgradeToProDemo,
        downgradeToFree,
        resetDailyQuota,
        logout,
        authModalOpen,
        setAuthModalOpen,
        hydrated,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside AppProvider");
  }
  return ctx;
}
