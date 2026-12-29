"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useNavigate } from "@/components/nav/PageTransition";
import { useAsk } from "@/lib/ask-context";
import { ask, SUGGESTIONS, type Answer } from "@/lib/brain-kb";
import { pages } from "@/data/graph";
import { projects } from "@/data/projects";

const TARGETS = [
  { label: "Home", href: "/", hint: "Page" },
  ...pages.map((p) => ({ ...p, hint: "Page" })),
  ...projects.map((p) => ({ label: p.title, href: `/projects#${p.id}`, hint: p.category })),
];

export default function AskBrain() {
  const { open, openAsk, closeAsk } = useAsk();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) closeAsk();
        else openAsk();
      } else if (e.key === "Escape" && open) closeAsk();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, openAsk, closeAsk]);

  return open ? <Menu /> : null;
}

function Menu() {
  const { seed, closeAsk } = useAsk();
  const navigate = useNavigate();
  const [q, setQ] = useState(seed ?? "");
  const [sel, setSel] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(() => (seed ? ask(seed) : null));
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const restore = document.activeElement as HTMLElement | null;
    input.current?.focus();
    return () => restore?.focus();
  }, []);

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    const found = TARGETS.filter((t) => !term || `${t.label} ${t.hint}`.toLowerCase().includes(term)).map((t) => ({
      key: t.href,
      label: t.label,
      hint: t.hint,
      run: () => {
        closeAsk();
        navigate(t.href);
      },
    }));
    const asks = (term ? [q.trim()] : SUGGESTIONS).map((s) => ({
      key: `ask-${s}`,
      label: term ? `Ask: ${s}` : s,
      hint: "Question",
      run: () => setAnswer(ask(s)),
    }));
    return term ? [...found, ...asks] : [...asks, ...found];
  }, [q, closeAsk, navigate]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const d = e.key === "ArrowDown" ? 1 : -1;
      setSel((s) => (s + d + items.length) % items.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      items[sel]?.run();
    }
  };

  return (
    <div className="no-print fixed inset-0 z-[60] flex items-start justify-center ask-backdrop bg-black/60 p-3 pt-[10vh]" onMouseDown={closeAsk}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search or ask"
        className="ask-panel w-full max-w-xl overflow-hidden rounded-2xl border border-hairline bg-raised"
        onMouseDown={(e) => e.stopPropagation()}
      >
                <div className="flex items-center border-b border-hairline">
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
              setAnswer(null);
            }}
            onKeyDown={onKeyDown}
            placeholder="Jump to a page, or ask about a project"
            aria-label="Search or ask a question"
            className="min-w-0 flex-1 bg-transparent px-4 py-3.5 outline-none placeholder:text-dim"
          />
          <button type="button" onClick={closeAsk} className="px-4 font-data text-xs text-dim hover:text-paper">Esc</button>
        </div>
        {answer ? (
          <div className="max-h-[60vh] overflow-y-auto p-4" aria-live="polite">
            <p className="whitespace-pre-line leading-relaxed">{answer.text}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {answer.sources.map((s) => (
                <Link key={s.href} href={s.href} onClick={closeAsk} className="btn btn-sm">
                  {s.label} →
                </Link>
              ))}
              <button type="button" className="btn btn-sm" onClick={() => { setAnswer(null); input.current?.focus(); }}>
                Back
              </button>
            </div>
          </div>
        ) : (
          <ul className="max-h-[55vh] overflow-y-auto py-1" role="listbox" aria-label="Results">
            {items.map((it, i) => (
              <li key={it.key} role="option" aria-selected={i === sel}>
                <button
                  type="button"
                  ref={i === sel ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined}
                  onMouseMove={() => setSel(i)}
                  onClick={it.run}
                  className={`flex w-full items-baseline justify-between gap-4 px-4 py-2 text-left text-sm ${i === sel ? "bg-signal text-ink" : ""}`}
                >
                  <span className="truncate">{it.label}</span>
                  <span className={`shrink-0 font-data text-[11px] ${i === sel ? "" : "text-dim"}`}>{it.hint}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
