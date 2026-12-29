"use client";

import { useState } from "react";
import { enqueue, GATE_WINDOW, newGate, stepGate } from "@/lib/demos";
import { useInterval } from "@/lib/hooks";
import type { DemoProps } from "./ProjectDemo";

export default function GateDemo({ inView }: DemoProps) {
  const [s, setS] = useState(newGate);
  const busy = s.queue.length > 0 || s.accounts.some((a) => a.used > 0);
  useInterval(() => setS(stepGate), 450, inView && busy);
  const full = s.accounts.every((a) => a.used >= a.budget);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setS((g) => enqueue(g, 20))}>
          Send 20 requests
        </button>
        <button type="button" className="btn btn-sm" onClick={() => setS((g) => enqueue(g, 3, 1))}>
          Add 3 urgent
        </button>
        <button type="button" className="btn btn-sm" onClick={() => setS(newGate())}>
          Reset
        </button>
      </div>

      <div>
        <p className="mb-1.5 flex justify-between text-sm text-dim">
          <span>Queue</span>
          <span className="font-data text-paper" data-testid="gate-queue">{s.queue.length}</span>
        </p>
        <div className="flex min-h-8 flex-wrap content-start gap-1 border border-hairline bg-ink p-1.5">
          {s.queue.slice(0, 60).map((r) => (
            <span key={r.id} title={r.priority ? "Urgent" : "Normal"} className={`h-2.5 w-2.5 ${r.priority ? "bg-signal" : "bg-paper/60"}`} />
          ))}
        </div>
      </div>

      <ul className="space-y-2">
        {s.accounts.map((a) => (
          <li key={a.name} className="grid grid-cols-[5.5rem_1fr_4.5rem] items-center gap-3 text-sm">
            <span>Account {a.name}</span>
            <span className="flex gap-1" aria-label={`${a.used} of ${a.budget} used`}>
              {Array.from({ length: a.budget }, (_, i) => (
                <span key={i} className={`h-4 flex-1 ${i < a.used ? (a.used === a.budget ? "bg-signal" : "bg-ok") : "bg-hairline"}`} />
              ))}
            </span>
            <span className="text-right font-data text-xs text-dim">{a.served} done</span>
          </li>
        ))}
      </ul>

      <p className="text-sm text-dim" aria-live="polite">
        {full && s.queue.length
          ? `All budgets used. Requests wait ${GATE_WINDOW - (s.tick % GATE_WINDOW)} ticks for the window to reset.`
          : "Each account can take 4 requests in one window. Urgent requests jump the queue. Send a burst and watch the leftover work wait."}
      </p>
    </div>
  );
}
