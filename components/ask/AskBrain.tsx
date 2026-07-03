"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useAsk } from "@/lib/ask-context";
import { useGame } from "@/lib/game-context";
import { ask, SUGGESTIONS, type Source } from "@/lib/brain-kb";

interface Msg {
  role: "user" | "brain";
  text: string;
  sources?: Source[];
}

export default function AskBrain() {
  const { open, seed, openAsk, closeAsk } = useAsk();
  const { unlock } = useGame();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);
  const askedOnce = useRef(false);

  const clearTimers = () => {
    timers.current.forEach(clearInterval);
    timers.current = [];
  };

  const send = useCallback(
    (raw: string) => {
      const query = raw.trim();
      if (!query || thinking) return;
      if (!askedOnce.current) {
        askedOnce.current = true;
        unlock("inquisitive");
      }
      setInput("");
      setMessages((m) => [...m, { role: "user", text: query }]);
      setThinking(true);

      const answer = ask(query);
      const words = answer.text.split(" ");

      // brief "thinking", then stream the grounded answer word by word
      const startTimer = setTimeout(() => {
        setThinking(false);
        setMessages((m) => [...m, { role: "brain", text: "" }]);
        let i = 0;
        const iv = setInterval(() => {
          i++;
          setMessages((m) => {
            const c = [...m];
            c[c.length - 1] = {
              role: "brain",
              text: words.slice(0, i).join(" "),
              sources: i >= words.length ? answer.sources : undefined,
            };
            return c;
          });
          if (i >= words.length) clearInterval(iv);
        }, 24);
        timers.current.push(iv);
      }, 420);
      timers.current.push(startTimer as unknown as ReturnType<typeof setInterval>);
    },
    [thinking, unlock],
  );

  // focus + optional seed question when opened
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    if (seed) send(seed);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Esc to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAsk();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeAsk]);

  // autoscroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => clearTimers, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Ask my brain"
        >
          {/* backdrop */}
          <button
            aria-label="Close"
            onClick={closeAsk}
            className="absolute inset-0 bg-ink/70 backdrop-blur-sm cursor-default"
          />

          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="relative w-full sm:max-w-lg h-[80vh] sm:h-[560px] flex flex-col border border-hairline bg-raised/95 backdrop-blur-md sm:rounded-none overflow-hidden"
          >
            {/* header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-hairline">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-node-cyan glow-cyan pulse-soft" />
                <div>
                  <p className="font-data text-[13px] text-paper tracking-wide">
                    ask my brain
                  </p>
                  <p className="font-data text-[9px] text-dim tracking-[0.15em]">
                    ANSWERS GROUNDED IN ROHAN&apos;S NOTES · WITH CITATIONS
                  </p>
                </div>
              </div>
              <button
                onClick={closeAsk}
                aria-label="Close"
                className="font-data text-xs text-dim hover:text-node-cyan px-2 py-1"
              >
                ✕ ESC
              </button>
            </div>

            {/* messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-5 py-5 space-y-4"
            >
              {messages.length === 0 && !thinking && (
                <div className="text-center pt-6">
                  <p className="font-display text-2xl text-paper mb-2">
                    Ask me anything about Rohan.
                  </p>
                  <p className="font-body italic text-dim text-sm mb-7">
                    I retrieve the answer from his notes and cite the source —
                    the same idea as his SecondBrain project.
                  </p>
                  <div className="flex flex-col gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="font-data text-[12px] text-dim hover:text-node-cyan border border-hairline hover:border-node-cyan/50 px-4 py-2.5 text-left transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  <div
                    className={
                      m.role === "user"
                        ? "max-w-[85%] bg-node-cyan/10 border border-node-cyan/30 px-4 py-2.5"
                        : "max-w-[90%]"
                    }
                  >
                    {m.role === "brain" && (
                      <p className="font-data text-[9px] tracking-[0.2em] text-node-cyan mb-1.5">
                        ✦ BRAIN
                      </p>
                    )}
                    <p
                      className={
                        m.role === "user"
                          ? "font-data text-[13px] text-paper"
                          : "font-body text-[15px] text-paper/90 leading-relaxed whitespace-pre-wrap"
                      }
                    >
                      {m.text}
                    </p>
                    {m.sources && m.sources.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3">
                        <span className="font-data text-[9px] tracking-[0.2em] text-dim">
                          SOURCES
                        </span>
                        {m.sources.map((s) => (
                          <Link
                            key={s.href + s.label}
                            href={s.href}
                            onClick={closeAsk}
                            className="wikilink font-data text-[11px]"
                          >
                            <span className="brackets">[[</span>
                            {s.label}
                            <span className="brackets">]]</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {thinking && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1.5 py-1">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="w-1.5 h-1.5 rounded-full bg-node-cyan"
                        style={{
                          animation: "pulse-soft 1s ease-in-out infinite",
                          animationDelay: `${d * 0.18}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="border-t border-hairline p-3 flex items-center gap-2"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, experience…"
                aria-label="Your question"
                className="flex-1 bg-ink/60 border border-hairline focus:border-node-cyan/60 outline-none px-4 py-2.5 font-body text-sm text-paper placeholder:text-dim"
              />
              <button
                type="submit"
                disabled={!input.trim() || thinking}
                className="font-data text-xs tracking-[0.15em] text-ink bg-node-cyan px-4 py-2.5 disabled:opacity-40 hover:brightness-110 transition"
              >
                ASK →
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Small reusable trigger button. */
export function AskButton({ className = "" }: { className?: string }) {
  const { openAsk } = useAsk();
  return (
    <button
      onClick={() => openAsk()}
      className={className}
      aria-label="Ask my brain"
    >
      ✦ ask my brain
    </button>
  );
}
