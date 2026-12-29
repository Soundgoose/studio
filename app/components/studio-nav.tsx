"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/admin", label: "Blogs & Newsletter" },
  { href: "/broadcasts", label: "Emails" },
  { href: "/attio", label: "Attio CRM" },
] as const;

export function StudioNav() {
  const pathname = usePathname();

  return (
    <header className="sg-nav-bar">
      <div className="sg-nav-inner">
        <Link href="/" className="sg-nav-brand" aria-label="Soundgoose Studio">
          <img
            src="/brand/Logo-Dark.svg"
            alt="Soundgoose"
            width={124}
            height={31}
            className="sg-nav-logo sg-logo--light"
          />
          <img
            src="/brand/Logo-Light.svg"
            alt="Soundgoose"
            width={124}
            height={31}
            className="sg-nav-logo sg-logo--dark"
          />
          <span className="sg-nav-brand-label">Studio</span>
        </Link>

        <nav className="sg-nav-links" aria-label="Studio navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`sg-nav-link ${isActive ? "sg-nav-link-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="sg-nav-right">
          <ThemeToggle className="sg-nav-theme-toggle" />
        </div>
      </div>
    </header>
  );
}
