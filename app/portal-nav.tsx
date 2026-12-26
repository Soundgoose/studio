"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./portal-nav.module.css";

const NAV_ITEMS = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  {
    href: "/admin",
    label: "Blogs & Newsletter",
    match: (p: string) => p.startsWith("/admin"),
  },
  {
    href: "/attio",
    label: "Attio Lists",
    match: (p: string) => p.startsWith("/attio") || p.startsWith("/waitlist"),
  },
  {
    href: "/broadcasts",
    label: "Newsletter Emails",
    match: (p: string) => p.startsWith("/broadcasts"),
  },
];

export function PortalNav() {
  const pathname = usePathname() || "/";

  return (
    <header className={styles.navHeader}>
      <div className={styles.navInner}>
        <Link href="/" className={styles.brandLockup}>
          <img
            src="/brand/Logo-Light.svg"
            alt="Soundgoose"
            width={132}
            height={26}
            className={styles.brandLogo}
          />
          <span className={styles.brandLabel}>Studio</span>
        </Link>

        <nav aria-label="Primary navigation">
          <ul className={styles.tabsList}>
            {NAV_ITEMS.map((item) => {
              const active = item.match(pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`${styles.tabLink} ${active ? styles.tabActive : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
