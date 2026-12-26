import Link from "next/link";
import config from "@payload-config";
import { getPayload } from "payload";
import { getAttioLists } from "../../lib/attio";

export const metadata = {
  title: "Home | Soundgoose Studio",
};

export const dynamic = "force-dynamic";

async function getCounts() {
  try {
    const payload = await getPayload({ config });
    const [blogs, newsletters, media] = await Promise.all([
      payload.count({ collection: "posts" }),
      payload.count({ collection: "newsletters" }),
      payload.count({ collection: "media" }),
    ]);
    return {
      ok: true as const,
      blogs: blogs.totalDocs,
      newsletters: newsletters.totalDocs,
      media: media.totalDocs,
    };
  } catch {
    return { ok: false as const, blogs: null, newsletters: null, media: null };
  }
}

export default async function StudioHomePage() {
  const [counts, attio] = await Promise.all([getCounts(), getAttioLists()]);

  return (
    <main className="sg-page">
      <header className="sg-page-header">
        <div>
          <h1 className="sg-page-title">Soundgoose Studio</h1>
          <p className="sg-page-subtitle">
            Write blogs, prepare newsletters, and check automated Attio lists.
          </p>
        </div>

        <div className="sg-actions">
          <Link
            href="/admin/collections/posts/create"
            className="sg-btn sg-btn-primary"
          >
            New blog
          </Link>
          <Link
            href="/admin/collections/newsletters/create"
            className="sg-btn sg-btn-secondary"
          >
            New newsletter
          </Link>
        </div>
      </header>

      <section className="sg-grid" aria-label="Workspace areas">
        <article className="sg-card">
          <div>
            <h2 className="sg-card-title">Blogs</h2>
            <p className="sg-card-body">
              Draft and publish articles with headings, images, tables, code,
              and callout blocks.
            </p>
          </div>
          <div>
            {counts.ok && (
              <div style={{ marginBottom: "0.75rem" }}>
                <div className="sg-stat-value">{counts.blogs}</div>
                <div className="sg-stat-label">
                  {counts.blogs === 1 ? "Blog" : "Blogs"} in database
                </div>
              </div>
            )}
            <div className="sg-card-footer">
              <Link href="/admin/collections/posts" className="sg-card-link">
                Open Blogs
              </Link>
              <Link
                href="/admin/collections/media"
                className="sg-card-link"
                style={{ color: "var(--sg-slate)", fontWeight: 500 }}
              >
                Media{counts.ok ? ` (${counts.media})` : ""}
              </Link>
            </div>
          </div>
        </article>

        <article className="sg-card">
          <div>
            <h2 className="sg-card-title">Newsletters</h2>
            <p className="sg-card-body">
              Prepare newsletter drafts, track broadcast status, and review past
              issues.
            </p>
          </div>
          <div>
            {counts.ok && (
              <div style={{ marginBottom: "0.75rem" }}>
                <div className="sg-stat-value">{counts.newsletters}</div>
                <div className="sg-stat-label">
                  {counts.newsletters === 1 ? "Newsletter" : "Newsletters"} in
                  database
                </div>
              </div>
            )}
            <div className="sg-card-footer">
              <Link
                href="/admin/collections/newsletters"
                className="sg-card-link"
              >
                Open Newsletters
              </Link>
              <Link
                href="/broadcasts"
                className="sg-card-link"
                style={{ color: "var(--sg-slate)", fontWeight: 500 }}
              >
                Email status
              </Link>
            </div>
          </div>
        </article>

        <article className="sg-card sg-card-tinted">
          <div>
            <h2 className="sg-card-title">Attio Lists</h2>
            <p className="sg-card-body">
              Check the automated lists synced from your website into Attio.
            </p>
          </div>
          <div>
            {attio.status === "ok" && (
              <div style={{ marginBottom: "0.75rem" }}>
                <div className="sg-stat-value">{attio.lists.length}</div>
                <div className="sg-stat-label">
                  {attio.lists.length === 1 ? "List" : "Lists"} connected
                </div>
              </div>
            )}
            <div className="sg-card-footer">
              <span
                className={`sg-badge ${
                  attio.status === "ok" ? "sg-badge-approved" : "sg-badge-review"
                }`}
              >
                {attio.status === "ok"
                  ? "Connected"
                  : attio.status === "missing_key"
                    ? "Needs API key"
                    : "Connection error"}
              </span>
              <Link href="/attio" className="sg-card-link">
                View lists
              </Link>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
