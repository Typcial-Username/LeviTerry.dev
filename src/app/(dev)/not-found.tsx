import type { Metadata } from "next";
import Link from "next/link";
import styles from "../../styles/NotFound.module.css";
import { RequestedPath } from "../../components/RequestedPath";

// 404 for the dev site, rendered inside the IDE chrome. Unmatched URLs reach
// it through [...missing]/page.tsx, which calls notFound().

export const metadata: Metadata = {
  title: "Levi Terry's Developer Portfolio | 404",
  robots: { index: false },
};

const SUGGESTIONS = [
  { href: "/", file: "index.html", hint: "Home" },
  { href: "/about", file: "about.json", hint: "About me" },
  { href: "/uat/sip", file: "sip.html", hint: "SIP project" },
  { href: "/fly", file: "fly.html", hint: "Flight instruction and pilot services" },
];

export default function NotFound() {
  return (
    <section className={styles.panel} aria-labelledby="not-found-title">
      <div className={styles.code} aria-hidden="true">
        404
      </div>
      <h1 id="not-found-title" className={styles.title}>
        The editor could not be opened because the file was not found.
      </h1>
      <pre className={styles.error}>
        <span className={styles.errorKind}>Error: ENOENT</span>: no such file or directory, open
        &apos;
        <span className={styles.path}>
          ~/leviterry.dev
          <RequestedPath />
        </span>
        &apos;
      </pre>

      <p className={styles.actionsLabel}>Open instead</p>
      <ul className={styles.actions}>
        {SUGGESTIONS.map((s) => (
          <li key={s.href}>
            {s.href === "/fly" ? (
              // The aviation pages use a different root layout, so this is a full page load.
              <a href={s.href}>
                <span className={styles.file}>{s.file}</span>
                <span className={styles.hint}>{s.hint}</span>
              </a>
            ) : (
              <Link href={s.href}>
                <span className={styles.file}>{s.file}</span>
                <span className={styles.hint}>{s.hint}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>

      <p className={styles.tip}>
        Tip: press <kbd className={styles.key}>Ctrl</kbd> + <kbd className={styles.key}>B</kbd> to
        browse every page in the explorer.
      </p>
    </section>
  );
}
