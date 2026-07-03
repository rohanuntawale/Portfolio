"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useGame } from "@/lib/game-context";

export default function AchievementToast() {
  const { lastUnlock } = useGame();

  return (
    <AnimatePresence>
      {lastUnlock && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-5 left-5 z-[70] border border-node-cyan/60 bg-raised px-4 py-3 font-data text-xs shadow-[0_0_28px_rgba(95,212,244,0.25)]"
          role="status"
        >
          <p className="text-node-cyan tracking-[0.3em] text-[10px] mb-1">
            DISCOVERY
          </p>
          <p className="text-paper">{lastUnlock}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
