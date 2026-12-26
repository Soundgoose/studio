import Link from "next/link";
import config from "@payload-config";
import { getPayload } from "payload";

export const metadata = {
  title: "Newsletter Emails | Soundgoose Studio",
};

export const dynamic = "force-dynamic";

function statusBadgeClass(status: string | null | undefined): string {
  if (status === "sent") return "sg-badge sg-badge-approved";
  if (status === "ready") return "sg-badge sg-badge-review";
  return "sg-badge sg-badge-neutral";
}

function statusLabel(status: string | null | undefined): string {
  if (status === "sent") return "Sent";
  if (status === "ready") return "In Review";
  return "Draft";
}

export default async function NewsletterEmailsPage() {
  let newsletters: Array<{
    id: string | number;
    issueNumber: number;
    title: string;
    broadcastStatus?: string | null;
    emailSubject?: string | null;
    publishedAt?: string | null;
  }> = [];
  let loadError: string | null = null;

  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "newsletters",
      sort: "-issueNumber",
      limit: 50,
    });
    newsletters = res.docs;
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Could not load newsletters.";
  }

  return (
    <main className="sg-page">
      <header className="sg-page-header">
        <div>
          <Link
            href="/"
            className="sg-card-link"
            style={{ display: "inline-block", marginBottom: "0.75rem" }}
          >
            ← Home
          </Link>
          <h1 className="sg-page-title">Emails</h1>
          <p className="sg-page-subtitle">
            Track broadcast status for newsletters saved in Blogs &amp;
            Newsletter.
          </p>
        </div>
        <div className="sg-actions">
          <Link
            href="/admin/collections/newsletters/create"
            className="sg-btn sg-btn-primary"
          >
            New newsletter
          </Link>
        </div>
      </header>

      {loadError ? (
        <section className="sg-empty">
          <h2 className="sg-empty-title">Could not load newsletters</h2>
          <p className="sg-empty-body">{loadError}</p>
        </section>
      ) : newsletters.length === 0 ? (
        <section className="sg-empty">
          <h2 className="sg-empty-title">No newsletters yet</h2>
          <p className="sg-empty-body">
            Create your first newsletter in Blogs &amp; Newsletter to see its
            subject line and send status here.
          </p>
          <Link
            href="/admin/collections/newsletters/create"
            className="sg-btn sg-btn-primary"
          >
            Create first newsletter
          </Link>
        </section>
      ) : (
        <section className="sg-table-wrap">
          <div className="sg-table-head-bar">
            <strong style={{ color: "var(--sg-navy)" }}>
              Newsletters ({newsletters.length})
            </strong>
            <span style={{ fontSize: "0.82rem", color: "var(--sg-slate)" }}>
              Delivery via Resend (SMTP fallback)
            </span>
          </div>

          <div className="sg-table-scroll">
            <table className="sg-table">
              <thead>
                <tr>
                  <th>Issue</th>
                  <th>Title</th>
                  <th>Email subject</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {newsletters.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>#{item.issueNumber}</td>
                    <td>{item.title}</td>
                    <td style={{ color: "var(--sg-slate)" }}>
                      {item.emailSubject || ""}
                    </td>
                    <td>
                      <span className={statusBadgeClass(item.broadcastStatus)}>
                        {statusLabel(item.broadcastStatus)}
                      </span>
                    </td>
                    <td>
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
        </section>
      )}
    </main>
  );
}
