"use client";

import { useEffect, useState } from "react";
import NeuralField from "@/components/bg/NeuralField";
import type { Hue } from "@/data/graph";

/**
 * Fixed, behind-everything backdrop for note pages:
 *   themed video → dark scrim → live neural field → vignette.
 *
 * A desaturated plexus loop (public/videos/neural.mp4, Pexels License —
 * free commercial use, no attribution) plays site-wide by default; each page's
 * hue comes from the neural field composited on top. Pass `video` to override
 * per page, or set VIDEOS_ENABLED = false to fall back to the neural field only.
 * Video is disabled on mobile and for reduced-motion users regardless.
 */
const VIDEOS_ENABLED = true;
const DEFAULT_VIDEO = "/videos/neural.mp4";
const DEFAULT_POSTER = "/videos/neural-poster.jpg";

export default function PageBackground({
  hue = "cyan",
  video,
}: {
  hue?: Hue;
  video?: string;
}) {
  const src = video ?? DEFAULT_VIDEO;
  const [allowVideo, setAllowVideo] = useState(false);

  useEffect(() => {
    if (!VIDEOS_ENABLED || !src) return;
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setAllowVideo(wide && !reduced);
  }, [src]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
    >
      {allowVideo && (
        <>
          <video
            src={src}
            poster={DEFAULT_POSTER}
            muted
            loop
            autoPlay
            playsInline
            preload="metadata"
            className="absolute inset-0 w-full h-full object-cover opacity-[0.28] blur-[3px] scale-105"
          />
          <div className="absolute inset-0 bg-ink/70" />
        </>
      )}
      <NeuralField hue={hue} />
      {/* vignette keeps the reading column calm */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 50% 42%, transparent 45%, rgba(10,14,22,0.9) 100%)",
        }}
      />
    </div>
  );
}
