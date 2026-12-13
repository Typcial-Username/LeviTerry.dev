"use client";

import { usePathname } from "next/navigation";

/** The URL path that wasn't found, for 404 pages (not-found.tsx gets no params). */
export function RequestedPath() {
  return <>{usePathname()}</>;
}
