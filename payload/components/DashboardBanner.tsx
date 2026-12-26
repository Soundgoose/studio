import React from "react";
import Link from "next/link";

export function DashboardBanner() {
  return (
    <section className="sg-admin-banner" aria-label="Quick actions">
      <div className="sg-admin-banner__copy">
        <h2 className="sg-admin-banner__title">Blogs &amp; Newsletter</h2>
        <p className="sg-admin-banner__text">
          Write drafts with autosave, upload images to Vercel Blob, and publish
          when ready.
        </p>
      </div>

      <div className="sg-admin-banner__actions">
        <Link
          href="/admin/collections/posts/create"
          className="sg-admin-btn sg-admin-btn--primary"
        >
          New blog
        </Link>
        <Link
          href="/admin/collections/newsletters/create"
          className="sg-admin-btn sg-admin-btn--secondary"
        >
          New newsletter
        </Link>
        <Link href="/attio" className="sg-admin-btn sg-admin-btn--secondary">
          Attio Lists
        </Link>
        <Link href="/" className="sg-admin-btn sg-admin-btn--ghost">
          Back to Home
        </Link>
      </div>
    </section>
  );
}
