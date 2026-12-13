"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

// One header for every aviation page. The right side follows the Round 2
// boards: full nav on /fly, a back link on /fly/book, and a link home to
// leviterry.dev on /fly/log.

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="av-header">
      <div className="av-wrap av-header__inner">
        <Link href="/fly" className="av-brand">
          {/* Same headshot as the dev site's top bar. Empty alt: the link
              text right after it already names the page. */}
          <Image
            src="/images/headshot.jpg"
            alt=""
            width={36}
            height={36}
            className="av-brand__photo"
            priority
          />
          LEVI TERRY
        </Link>
        <HeaderRight pathname={pathname} />
      </div>
    </header>
  );
}

function HeaderRight({ pathname }: { pathname: string }) {
  if (pathname.startsWith("/fly/book")) {
    return (
      <nav aria-label="Main" className="av-nav">
        <Link href="/fly" className="av-nav__plain">
          ← SERVICES
        </Link>
      </nav>
    );
  }

  if (pathname.startsWith("/fly/log")) {
    return (
      <nav aria-label="Main" className="av-nav">
        {/* Plain <a>: "/" is under the (dev) root layout. */}
        <a href="/" className="av-nav__plain">
          leviterry.dev
        </a>
      </nav>
    );
  }

  return (
    <nav aria-label="Main" className="av-nav">
      <Link href="/fly#services" className="av-nav__link">
        SERVICES
      </Link>
      <Link href="/fly#credentials" className="av-nav__link">
        CREDENTIALS
      </Link>
      <Link href="/fly/log" className="av-nav__link">
        TRAINING LOG
      </Link>
      <Link href="/fly/book" className="av-btn av-btn--primary av-btn--nav">
        BOOK / QUOTE
      </Link>
    </nav>
  );
}
