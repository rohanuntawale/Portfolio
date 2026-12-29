"use client";

import { useMemo, useState } from "react";
import { retrieve, tokens, vault } from "@/lib/demos";

const QUESTIONS = ["Why use RAG?", "What tools does MCP expose?", "Can I run it locally with Ollama?"];


function Highlight({ text, query }: { text: string; query: string }) {
  const q = new Set(tokens(query));
  return (
    <>
      {text.split(/([A-Za-z0-9]+)/).map((w, i) =>
        q.has(w.toLowerCase()) ? (
          <mark key={i} className="bg-signal text-ink">{w}</mark>
        ) : (
          w
        ),
      )}
    </>
  );
}

export default function BrainDemo() {
  const [input, setInput] = useState(QUESTIONS[0]);
  const [query, setQuery] = useState(QUESTIONS[0]);
  const hits = useMemo(() => retrieve(query), [query]);
  const run = (q: string) => {
    setInput(q);
    setQuery(q);
  };

  return (
    <div className="grid gap-5 @2xl:grid-cols-2">
      <div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Question for the sample notes"
            className="min-w-0 flex-1 border border-hairline bg-ink px-3 py-2 text-sm"
          />
          <button className="btn btn-primary btn-sm">Ask</button>
        </form>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {QUESTIONS.map((q) => (
            <button key={q} type="button" className="btn btn-sm" onClick={() => run(q)}>{q}</button>
          ))}
        </div>
        <div className="mt-4 space-y-3" aria-live="polite">
          {hits.length === 0 && <p className="text-sm text-dim">None of the sample notes match that question.</p>}
          {hits.map(({ passage, score }) => (
            <div key={passage.heading} className="border-l-2 border-signal pl-3">
              <p className="text-sm leading-relaxed"><Highlight text={passage.text} query={query} /></p>
              <p className="mt-1 font-data text-xs text-dim">
                [{passage.note} › {passage.heading}] · score {score.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm text-dim">Sample notes. Highlighted rows are the passages the search picked.</p>
        <ul className="space-y-1">
          {vault.map((p) => {
            const on = hits.some((h) => h.passage === p);
            return (
              <li key={p.heading} className={`flex justify-between gap-3 border px-3 py-1.5 text-sm ${on ? "border-signal text-paper" : "border-hairline text-dim"}`}>
                <span>{p.heading}</span>
                <span className="font-data text-xs">{p.note}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
