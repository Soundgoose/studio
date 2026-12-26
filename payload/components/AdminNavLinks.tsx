import React from "react";
import Link from "next/link";

export function AdminNavLinks() {
  return (
    <div className="sg-admin-nav-extra">
      <div className="nav-group__label">Studio</div>
      <Link href="/" className="nav__link">
        Home
      </Link>
      <Link href="/attio" className="nav__link">
        Attio Lists
      </Link>
      <Link href="/broadcasts" className="nav__link">
        Newsletter Emails
      </Link>
    </div>
  );
}
