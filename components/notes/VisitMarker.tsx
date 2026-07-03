"use client";

import { useVisit } from "@/lib/hooks";

/** Invisible helper so server-rendered pages can mark themselves visited. */
export default function VisitMarker({ id }: { id: string }) {
  useVisit(id);
  return null;
}
