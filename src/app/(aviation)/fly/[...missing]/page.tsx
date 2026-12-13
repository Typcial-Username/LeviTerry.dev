import { notFound } from "next/navigation";

// Unmatched /fly/* URLs get the glass-cockpit 404 in (aviation)/not-found.tsx
// instead of falling through to the dev site's catch-all.

export default function Missing() {
  notFound();
}
