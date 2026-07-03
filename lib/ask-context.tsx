"use client";

import { createContext, useCallback, useContext, useState } from "react";

interface AskState {
  open: boolean;
  seed: string | null;
  openAsk: (seed?: string) => void;
  closeAsk: () => void;
}

const AskContext = createContext<AskState | null>(null);

export function AskProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [seed, setSeed] = useState<string | null>(null);

  const openAsk = useCallback((s?: string) => {
    setSeed(s ?? null);
    setOpen(true);
  }, []);
  const closeAsk = useCallback(() => setOpen(false), []);

  return (
    <AskContext.Provider value={{ open, seed, openAsk, closeAsk }}>
      {children}
    </AskContext.Provider>
  );
}

export function useAsk(): AskState {
  const ctx = useContext(AskContext);
  if (!ctx) throw new Error("useAsk must be used inside <AskProvider>");
  return ctx;
}
