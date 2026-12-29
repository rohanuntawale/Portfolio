"use client";

import { useState } from "react";
import Image from "next/image";
import { useInterval } from "@/lib/hooks";
import type { DemoProps } from "./ProjectDemo";

const STEPS = [
  { name: "Distress sound", detail: "A scream, a cry, or a call for help. Her voice is enough to trigger this. A phone, an app, or a wearable is optional." },
  { name: "Sensing node", detail: "An ESP32-S3 on a pole, a small microcontroller, screens the audio with a 34 kB model. It sorts the sound into background, scream, cry, or help." },
  { name: "Encrypted alert", detail: "A 25-byte packet goes out over LoRa, a long-range radio. AES-128 seals it, and a replay counter blocks reused packets. A 4-second clip follows over Wi-Fi." },
  { name: "Hub check", detail: "A Raspberry Pi 5 runs a deeper audio model on the clip. It also weighs motion, darkness, and time of day before it trusts the alert." },
  { name: "Drone dispatch", detail: "The F450 flies to the node's surveyed GPS location, records camera evidence, and returns home." },
];

export default function VanniDemo({ inView, reduced }: DemoProps) {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  useInterval(() => setStep((s) => (s + 1) % STEPS.length), 2600, inView && auto && !reduced);

  const go = (i: number) => {
    setAuto(false);
    setStep((i + STEPS.length) % STEPS.length);
  };

  return (
    <div className="grid gap-5 @2xl:grid-cols-[1.1fr_1fr]">
      <div className="grid grid-cols-2 gap-2">
        <Image src="/projects/drone-hover.jpg" alt="The VanniKawachh prototype drone hovering outdoors" width={900} height={576} className="h-full w-full object-cover" />
        <Image src="/projects/drone-sky.jpg" alt="The prototype drone flying against a grey sky" width={900} height={630} className="h-full w-full object-cover" />
        <p className="col-span-2 text-xs text-dim">Photos of the prototype drone in flight. Click a step to read what happens there.</p>
      </div>
      <div>
        <ol className="space-y-1">
          {STEPS.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === step ? "step" : undefined}
                className={`flex w-full items-center gap-3 border px-3 py-2 text-left text-sm ${
                  i === step ? "border-signal bg-signal text-ink" : i < step ? "border-hairline text-paper" : "border-hairline text-dim"
                }`}
              >
                <span className="font-data text-xs">{i + 1}</span>
                <span className="font-semibold">{s.name}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-3 min-h-[4.5em] text-sm leading-relaxed text-paper/85" aria-live="polite">
          {STEPS[step].detail}
        </p>
        <div className="mt-2 flex gap-2">
          <button type="button" className="btn btn-sm" onClick={() => go(step - 1)}>Back</button>
          <button type="button" className="btn btn-sm" onClick={() => go(step + 1)}>Next step</button>
        </div>
      </div>
    </div>
  );
}
