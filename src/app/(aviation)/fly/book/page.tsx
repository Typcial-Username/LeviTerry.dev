import type { Metadata } from "next";
import { getAviationConfig, getService, isEnabled } from "../../../../lib/aviation/config";
import { BookingTabs, type BookingTab } from "../../_components/BookingTabs";

export const metadata: Metadata = {
  title: "Book a lesson or request a quote",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [config, { tab }] = await Promise.all([getAviationConfig(), searchParams]);
  const initialTab: BookingTab = tab === "quote" ? "quote" : "lesson";

  return (
    <div className="av-wrap" style={{ paddingTop: 56, paddingBottom: 72, display: "flex", flexDirection: "column", gap: 28 }}>
      <h1 className="av-h1 av-h1--page" style={{ fontSize: "clamp(40px, 6vw, 60px)" }}>
        Book or request a quote
      </h1>
      <BookingTabs
        initialTab={initialTab}
        lessonsEnabled={isEnabled(config, "cfi")}
        quotesEnabled={isEnabled(config, "ferry") || isEnabled(config, "contract")}
        deposit={getService(config, "cfi")?.deposit}
      />
    </div>
  );
}
