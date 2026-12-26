import React from "react";
import Link from "next/link";

export function DashboardBanner() {
  return (
    <section className="sg-dash-banner">
      <div className="sg-dash-banner__copy">
        <span className="sg-dash-banner__eyebrow">Editorial Command</span>
        <h2 className="sg-dash-banner__title">Sound Goose Content Studio</h2>
        <p className="sg-dash-banner__subtitle">
          Draft, review, and publish Blogs and Newsletters with live autosave
          and Vercel Blob media storage.
        </p>
      </div>

      <div className="sg-dash-banner__actions">
        <Link
          href="/admin/collections/posts/create"
          className="sg-dash-btn sg-dash-btn--primary"
        >
          + New Blog
        </Link>
        <Link
          href="/admin/collections/newsletters/create"
          className="sg-dash-btn sg-dash-btn--secondary"
        >
          + New Newsletter
        </Link>
        <Link
          href="/admin/collections/media"
          className="sg-dash-btn sg-dash-btn--ghost"
        >
          Media Library
        </Link>
        <Link href="/" className="sg-dash-btn sg-dash-btn--ghost">
          ← Studio Portal
        </Link>
      </div>
    </section>
  );
}
