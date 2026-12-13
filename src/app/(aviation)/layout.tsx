import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter, JetBrains_Mono } from "next/font/google";
import { getAviationConfig } from "../../lib/aviation/config";
import { SiteHeader } from "./_components/SiteHeader";
import "./aviation.css";

// Root layout for the aviation route group. It deliberately does not load
// globals.css or the IDE chrome from (dev): owners never see the IDE skin.

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-av-display",
});
const body = Inter({ subsets: ["latin"], variable: "--font-av-body" });
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-av-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Levi Terry | Flight instruction and pilot services",
    template: "%s | Levi Terry",
  },
  description:
    "Flight instruction, contract flying and aircraft ferry in Phoenix, AZ. Pilot services only: you provide the aircraft.",
};

export const viewport: Viewport = {
  themeColor: "#0a0f1a",
  colorScheme: "dark",
};

export default async function AviationLayout({ children }: { children: React.ReactNode }) {
  const { pilot } = await getAviationConfig();

  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <body className="av-body">
        <a href="#main" className="av-skip">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="av-main">
          {children}
        </main>
        <footer className="av-footer">
          <div className="av-wrap av-footer__inner">
            <span>
              © {pilot.name} · {pilot.base}
            </span>
            {/* Plain <a>: "/" lives under the (dev) root layout, so this is a full page load. */}
            <a href="/">leviterry.dev</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
