import Link from "next/link";
import config from "@payload-config";
import { getPayload } from "payload";
import { getAttioLists } from "../../lib/attio";
import { getEmailEnvStatus } from "../../lib/email-config";

export const metadata = {
  title: "Overview | Soundgoose Studio",
};

export const dynamic = "force-dynamic";

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function broadcastBadgeClass(status: string | null | undefined): string {
  if (status === "sent") return "sg-badge sg-badge-approved";
  if (status === "ready") return "sg-badge sg-badge-review";
  return "sg-badge sg-badge-neutral";
}

function broadcastLabel(status: string | null | undefined): string {
  if (status === "sent") return "Sent";
  if (status === "ready") return "Ready";
  return "Draft";
}

async function getOverviewData() {
  try {
    const payload = await getPayload({ config });
    const [
      blogsTotal,
      newslettersTotal,
      newslettersSent,
      recentBlogs,
      recentNewsletters,
    ] = await Promise.all([
      payload.count({ collection: "posts" }),
      payload.count({ collection: "newsletters" }),
      payload.count({
        collection: "newsletters",
        where: { broadcastStatus: { equals: "sent" } },
      }),
      payload.find({
        collection: "posts",
        sort: "-updatedAt",
        limit: 5,
        draft: true,
      }),
      payload.find({
        collection: "newsletters",
        sort: "-issueNumber",
        limit: 5,
        draft: true,
      }),
    ]);

    return {
      ok: true as const,
      blogsTotal: blogsTotal.totalDocs,
      newslettersTotal: newslettersTotal.totalDocs,
      newslettersSent: newslettersSent.totalDocs,
      recentBlogs: recentBlogs.docs,
      recentNewsletters: recentNewsletters.docs,
    };
  } catch {
    return {
      ok: false as const,
      blogsTotal: 0,
      newslettersTotal: 0,
      newslettersSent: 0,
      recentBlogs: [],
      recentNewsletters: [],
    };
  }
}

export default async function StudioOverviewPage() {
  const [content, attio] = await Promise.all([
    getOverviewData(),
    getAttioLists(),
  ]);
  const email = getEmailEnvStatus();

  const attioCountLabel =
    attio.status === "ok"
      ? String(attio.lists.length)
      : "—";

  const attioMeta =
    attio.status === "ok"
      ? `${attio.lists.length === 1 ? "list" : "lists"} connected`
      : attio.status === "missing_key"
        ? "ATTIO_API_KEY missing"
        : "Connection error";

  return (
    <main className="sg-page">
      <header className="sg-page-header">
        <div>
          <h1 className="sg-page-title">Overview</h1>
          <p className="sg-page-subtitle">
            Content, email delivery, and Attio CRM at a glance.
          </p>
        </div>
        <div className="sg-actions">
          <Link
            href="/admin/collections/posts/create"
            className="sg-btn sg-btn-secondary"
          >
            New blog
          </Link>
          <Link
            href="/admin/collections/newsletters/create"
            className="sg-btn sg-btn-primary"
          >
            New newsletter
          </Link>
        </div>
      </header>

      <section className="sg-overview-stats" aria-label="Studio summary">
        <Link href="/admin/collections/posts" className="sg-stat-card">
          <span className="sg-stat-label">Blogs</span>
          <span className="sg-stat-value">
            {content.ok ? content.blogsTotal : "—"}
          </span>
          <span className="sg-stat-meta">Edit in Payload →</span>
        </Link>

        <Link href="/admin/collections/newsletters" className="sg-stat-card">
          <span className="sg-stat-label">Newsletters</span>
          <span className="sg-stat-value">
            {content.ok ? content.newslettersTotal : "—"}
          </span>
          <span className="sg-stat-meta">
            {content.ok ? `${content.newslettersSent} sent` : "Edit in Payload →"}
          </span>
        </Link>

        <Link href="/broadcasts" className="sg-stat-card">
          <span className="sg-stat-label">Emails</span>
          <span className="sg-stat-status">
            <span
              className={`sg-badge ${
                email.canBroadcast
                  ? "sg-badge-approved"
                  : email.canTestSend
                    ? "sg-badge-review"
                    : "sg-badge-neutral"
              }`}
            >
              {email.providerLabel}
            </span>
          </span>
          <span className="sg-stat-meta">Setup &amp; send →</span>
        </Link>

        <Link href="/attio" className="sg-stat-card">
          <span className="sg-stat-label">Attio CRM</span>
          <span className="sg-stat-value">{attioCountLabel}</span>
          <span className="sg-stat-meta">{attioMeta}</span>
        </Link>
      </section>

      <section className="sg-overview-panels" aria-label="Recent content">
        <div className="sg-table-wrap">
          <div className="sg-table-head-bar">
            <strong className="sg-table-title">Recent blogs</strong>
            <Link href="/admin/collections/posts" className="sg-card-link">
              Open in Payload
            </Link>
          </div>
          {!content.ok ? (
            <div className="sg-table-empty">Could not load blogs.</div>
          ) : content.recentBlogs.length === 0 ? (
            <div className="sg-table-empty">
              No blogs yet.{" "}
              <Link
                href="/admin/collections/posts/create"
                className="sg-card-link"
              >
                Create one in Payload
              </Link>
              .
            </div>
          ) : (
            <div className="sg-table-scroll">
              <table className="sg-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th aria-label="Edit" />
                  </tr>
                </thead>
                <tbody>
                  {content.recentBlogs.map((post) => (
                    <tr key={post.id}>
                      <td>{post.title || "Untitled draft"}</td>
                      <td>
                        <span
                          className={`sg-badge ${
                            post._status === "published"
                              ? "sg-badge-approved"
                              : "sg-badge-neutral"
                          }`}
                        >
                          {post._status === "published" ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="sg-nowrap sg-text-muted">
                        {formatShortDate(post.updatedAt)}
                      </td>
                      <td className="sg-nowrap sg-align-right">
                        <Link
                          href={`/admin/collections/posts/${post.id}`}
                          className="sg-card-link"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="sg-table-wrap">
          <div className="sg-table-head-bar">
            <strong className="sg-table-title">Recent newsletters</strong>
            <Link href="/broadcasts" className="sg-card-link">
              Send email
            </Link>
          </div>
          {!content.ok ? (
            <div className="sg-table-empty">Could not load newsletters.</div>
          ) : content.recentNewsletters.length === 0 ? (
            <div className="sg-table-empty">
              No newsletters yet.{" "}
              <Link
                href="/admin/collections/newsletters/create"
                className="sg-card-link"
              >
                Create one in Payload
              </Link>
              .
            </div>
          ) : (
            <div className="sg-table-scroll">
              <table className="sg-table">
                <thead>
                  <tr>
                    <th>Issue</th>
                    <th>Title</th>
                    <th>Email</th>
                    <th aria-label="Edit" />
                  </tr>
                </thead>
                <tbody>
                  {content.recentNewsletters.map((item) => (
                    <tr key={item.id}>
                      <td className="sg-text-strong">
                        {item.issueNumber ? `#${item.issueNumber}` : "—"}
                      </td>
                      <td>{item.title || "Untitled draft"}</td>
                      <td>
                        <span className={broadcastBadgeClass(item.broadcastStatus)}>
                          {broadcastLabel(item.broadcastStatus)}
                        </span>
                      </td>
                      <td className="sg-nowrap sg-align-right">
                        <Link
                          href={`/admin/collections/newsletters/${item.id}`}
                          className="sg-card-link"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
