"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { siteAchievements } from "@/data/achievements";

const STORAGE_KEY = "rohan-brain-save";
export const ALL_PAGES = ["about", "projects", "journey", "contact", "facts"];

interface SaveData {
  unlocked: string[];
  visited: string[];
}

interface BrainState {
  unlocked: string[];
  visited: string[];
  lastUnlock: string | null;
  unlock: (id: string) => void;
  markVisited: (pageId: string) => void;
}

const BrainContext = createContext<BrainState | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [visited, setVisited] = useState<string[]>([]);
  const [lastUnlock, setLastUnlock] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const save: SaveData = JSON.parse(raw);
        setUnlocked(Array.isArray(save.unlocked) ? save.unlocked : []);
        setVisited(Array.isArray(save.visited) ? save.visited : []);
      }
    } catch {
      // corrupt save — start fresh
    }
  }, []);

  const persist = useCallback((data: Partial<SaveData>) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const prev: SaveData = raw
        ? JSON.parse(raw)
        : { unlocked: [], visited: [] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...prev, ...data }));
    } catch {
      // private mode — explore without saving
    }
  }, []);

  const unlock = useCallback(
    (id: string) => {
      setUnlocked((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        persist({ unlocked: next });
        const meta = siteAchievements.find((a) => a.id === id);
        setLastUnlock(meta ? meta.name : id);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setLastUnlock(null), 4000);
        return next;
      });
    },
    [persist],
  );

  const markVisited = useCallback(
    (pageId: string) => {
      setVisited((prev) => {
        if (prev.includes(pageId)) return prev;
        const next = [...prev, pageId];
        persist({ visited: next });
        if (ALL_PAGES.every((p) => next.includes(p))) unlock("cartographer");
        return next;
      });
    },
    [persist, unlock],
  );

  return (
    <BrainContext.Provider
      value={{ unlocked, visited, lastUnlock, unlock, markVisited }}
    >
      {children}
    </BrainContext.Provider>
  );
}

export function useGame(): BrainState {
  const ctx = useContext(BrainContext);
  if (!ctx) throw new Error("useGame must be used inside <GameProvider>");
  return ctx;
}
