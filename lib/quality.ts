export type Quality = "high" | "low" | "none";

/** Picks a rendering tier from device hints. */
export function detectQuality(): Quality {
  if (typeof window === "undefined") return "none";
  // The stage itself falls back to "none" if creating the renderer fails.
  if (typeof WebGLRenderingContext === "undefined") return "none";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "low";
  if ((nav.deviceMemory ?? 8) <= 2) return "low";
  if ((nav.hardwareConcurrency ?? 8) <= 2) return "low";
  return "high";
}

export function pixelRatioFor(q: Quality, dpr: number) {
  return Math.min(dpr || 1, q === "high" ? 1.5 : 1);
}
