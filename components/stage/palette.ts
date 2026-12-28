export const C = {
  ink: 0x101827,
  raised: 0x172134,
  hairline: 0x2c3a52,
  paper: 0xece6d6,
  dim: 0xa3abba,
  signal: 0xd93a2b,
  timing: 0x8e6cc9,
};

/** Small seeded generator so the star chart is the same on every load. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function fontFamily(variable: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return v || fallback;
}
