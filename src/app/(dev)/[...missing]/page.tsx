import { notFound } from "next/navigation";

// Catch-all for URLs no other route matches. With one root layout per route
// group there is no app-wide not-found; this sends unmatched URLs to
// (dev)/not-found.tsx, inside the IDE chrome, with a 404 status.
// More specific routes (static pages, /api/*, /fly/*, public files) always win.

export default function Missing() {
  notFound();
}
