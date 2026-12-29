"use client";

import { useEffect, useRef, useState } from "react";
import { estimatePitch } from "@/lib/demos";
import { useInterval } from "@/lib/hooks";
import type { DemoProps } from "./ProjectDemo";

const SAMPLES = [
  { name: "Calm", pitch: 128, wpm: 138, fillers: 1, slouch: 0, cue: "Steady pace. Keep going." },
  { name: "Rushed", pitch: 176, wpm: 196, fillers: 6, slouch: 0.4, cue: "Slow down and pause between points." },
  { name: "Slouched", pitch: 112, wpm: 104, fillers: 3, slouch: 1, cue: "Sit up and bring your head back over your shoulders." },
];

export default function SpeakDemo({ inView, reduced }: DemoProps) {
  const [sample, setSample] = useState(0);
  const [t, setT] = useState(0);
  const [mic, setMic] = useState<"off" | "on" | "error">("off");
  const [live, setLive] = useState({ pitch: 0, level: -60 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<{ ctx: AudioContext; stream: MediaStream; an: AnalyserNode } | null>(null);
  const s = SAMPLES[sample];

  const stopMic = () => {
    const a = audio.current;
    if (a) {
      a.stream.getTracks().forEach((tr) => tr.stop());
      void a.ctx.close();
      audio.current = null;
    }
  };
  useEffect(() => stopMic, []);
  useEffect(() => {
    if (!inView && audio.current) {
      stopMic();
      setMic("off");
    }
  }, [inView]);

  const startMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const an = ctx.createAnalyser();
      an.fftSize = 2048;
      ctx.createMediaStreamSource(stream).connect(an);
      audio.current = { ctx, stream, an };
      setMic("on");
    } catch {
      setMic("error");
    }
  };

  const draw = (time: number) => {
    const c = canvas.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    const W = c.width;
    const H = c.height;
    g.clearRect(0, 0, W, H);
    g.strokeStyle = "#ff7a59";
    g.lineWidth = 2;
    g.beginPath();
    const a = audio.current;
    if (a) {
      const buf = new Float32Array(a.an.fftSize);
      a.an.getFloatTimeDomainData(buf);
      for (let i = 0; i < buf.length; i += 4) g.lineTo((i / buf.length) * W, H / 2 + buf[i] * H * 1.5);
      let rms = 0;
      for (const v of buf) rms += v * v;
      rms = Math.sqrt(rms / buf.length);
      setLive({ pitch: Math.round(estimatePitch(buf, a.ctx.sampleRate)), level: Math.round(20 * Math.log10(rms || 1e-4)) });
    } else {
      for (let x = 0; x <= W; x += 2) {
        const env = Math.max(0, Math.sin(x / 38 + time * 3) * 0.6 + 0.4);
        g.lineTo(x, H / 2 + Math.sin(x / (900 / s.pitch) + time * 20) * env * H * 0.38);
      }
    }
    g.stroke();
  };

  useEffect(() => {
    draw(t);
  }, [t, sample, mic]);
  useInterval(() => setT((v) => v + 0.05), 50, inView && (mic === "on" || !reduced));

  const sway = reduced ? 0 : Math.sin(t * 1.5) * 2;
  const head = { x: 60 + s.slouch * 10 + sway, y: 30 + s.slouch * 12 };
  const sh = { y: 58 + s.slouch * 4 };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {SAMPLES.map((x, i) => (
          <button key={x.name} type="button" className="btn btn-sm" aria-pressed={i === sample} onClick={() => setSample(i)}>
            {x.name}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-sm ml-auto"
          aria-pressed={mic === "on"}
          onClick={() => (mic === "on" ? (stopMic(), setMic("off")) : startMic())}
        >
          {mic === "on" ? "Stop mic" : "Use my mic"}
        </button>
      </div>

      <div className="grid grid-cols-[7rem_1fr] gap-3">
        <svg viewBox="0 0 120 140" className="w-full border border-hairline bg-ink" role="img" aria-label={`Pose skeleton, ${s.name.toLowerCase()}`}>
          <g stroke="#fff4e6" strokeWidth="2" fill="none">
            <path d={`M${head.x} ${head.y + 10} L60 ${sh.y}`} />
            <path d={`M38 ${sh.y} L82 ${sh.y + s.slouch * 6}`} />
            <path d={`M38 ${sh.y} L30 90 L${36 + sway} 112 M82 ${sh.y + s.slouch * 6} L92 90 L${86 - sway} 112`} />
            <path d={`M38 ${sh.y} L46 118 L74 118 L82 ${sh.y + s.slouch * 6}`} />
          </g>
          <circle cx={head.x} cy={head.y} r="10" fill="none" stroke="#ff7a59" strokeWidth="2" />
          {[[38, sh.y], [82, sh.y + s.slouch * 6], [30, 90], [92, 90], [46, 118], [74, 118]].map(([x, y], i) => (
            <rect key={i} x={x - 2.5} y={y - 2.5} width="5" height="5" fill="#ff7a59" />
          ))}
        </svg>
        <div className="flex min-w-0 flex-col gap-2">
          <canvas ref={canvas} width={400} height={90} className="h-20 w-full border border-hairline bg-ink" aria-label="Audio waveform" role="img" />
          <dl className="grid grid-cols-3 gap-2 font-data">
            {(mic === "on"
              ? [["Pitch", live.pitch ? `${live.pitch} Hz` : "–"], ["Level", `${live.level} dB`], ["Source", "Mic"]]
              : [["Pitch", `${s.pitch} Hz`], ["Pace", `${s.wpm} wpm`], ["Fillers", String(s.fillers)]]
            ).map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[11px] text-dim">{k}</dt>
                <dd className="truncate text-sm">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="text-sm text-paper/85" aria-live="polite">
        {mic === "on"
          ? "Listening. Pitch and level are measured in your browser. The audio stays on this machine."
          : mic === "error"
            ? "The browser blocked the microphone. The sample readings are still on screen."
            : s.cue}
      </p>
    </div>
  );
}
