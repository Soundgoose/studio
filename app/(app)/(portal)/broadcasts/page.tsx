import Link from "next/link";
import config from "@payload-config";
import { getPayload } from "payload";
import { getEmailEnvStatus } from "../../../lib/email-config";
import { EmailSender, type SendableItem } from "./email-sender";

export const metadata = {
  title: "Emails | Soundgoose Studio",
};

export const dynamic = "force-dynamic";

function newsletterStatus(status: string | null | undefined): {
  label: string;
  tone: "approved" | "review" | "neutral";
} {
  if (status === "sent") return { label: "Sent", tone: "approved" };
  if (status === "ready") return { label: "Ready", tone: "review" };
  return { label: "Draft", tone: "neutral" };
}

export default async function EmailsPage() {
  const emailEnv = getEmailEnvStatus();

  let newsletters: SendableItem[] = [];
  let blogs: SendableItem[] = [];
  let loadError: string | null = null;

  try {
    const payload = await getPayload({ config });
    const [newsletterRes, blogRes] = await Promise.all([
      payload.find({
        collection: "newsletters",
        sort: "-issueNumber",
        limit: 50,
        draft: true,
      }),
      payload.find({
        collection: "posts",
        sort: "-updatedAt",
        limit: 50,
        draft: true,
      }),
    ]);

    newsletters = newsletterRes.docs.map((item) => {
      const status = newsletterStatus(item.broadcastStatus);
      return {
        id: String(item.id),
        contentType: "newsletter",
        title: item.title || "Untitled draft",
        slug: item.slug || "",
        issueNumber: item.issueNumber,
        subject:
          item.emailSubject ||
          (item.issueNumber
            ? `Sound Goose Issue #${item.issueNumber}: ${item.title || "Untitled draft"}`
            : item.title || "Untitled newsletter"),
        excerpt: item.emailExcerpt || "",
        statusLabel: status.label,
        statusTone: status.tone,
        editHref: `/admin/collections/newsletters/${item.id}`,
      };
    });

    blogs = blogRes.docs.map((post) => ({
      id: String(post.id),
      contentType: "blog",
      title: post.title || "Untitled draft",
      slug: post.slug || "",
      subject: post.title || "Untitled draft",
      excerpt: post.excerpt || "",
      statusLabel: post._status === "published" ? "Published" : "Draft",
      statusTone: post._status === "published" ? "approved" : "neutral",
      editHref: `/admin/collections/posts/${post.id}`,
    }));
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Could not load content from Payload.";
  }

  const setupItems = [
    {
      name: "RESEND_API_KEY",
      detail: "Primary delivery for test sends and broadcasts.",
      ready: emailEnv.resendApiKey,
      required: true,
    },
    {
      name: "RESEND_AUDIENCE_ID",
      detail: "Audience list ID used when broadcasting to subscribers.",
      ready: emailEnv.resendAudienceId,
      required: true,
    },
    {
      name: "EMAIL_FROM_ADDRESS",
      detail: `Sender address (currently ${emailEnv.fromAddress}).`,
      ready: true,
      required: false,
    },
    {
      name: "PURELYMAIL_USER / PURELYMAIL_PASSWORD",
      detail: `Optional SMTP fallback for test sends (${emailEnv.smtpHost}).`,
      ready: emailEnv.smtpConfigured,
      required: false,
    },
  ];

  return (
    <main className="sg-page">
      <header className="sg-page-header">
        <div>
          <h1 className="sg-page-title">Emails</h1>
          <p className="sg-page-subtitle">
            Mail setup and sending for blogs and newsletters. Edit content in
            Payload.
          </p>
        </div>
        <div className="sg-actions">
          <span
            className={`sg-badge ${
              emailEnv.canBroadcast
                ? "sg-badge-approved"
                : emailEnv.canTestSend
                  ? "sg-badge-review"
                  : "sg-badge-neutral"
            }`}
          >
            {emailEnv.providerLabel}
          </span>
          <Link
            href="/admin/collections/newsletters"
            className="sg-btn sg-btn-secondary"
          >
            Open in Payload
          </Link>
        </div>
      </header>

      <div className="sg-emails-stack">
        {loadError ? (
          <section className="sg-empty">
            <h2 className="sg-empty-title">Could not load content</h2>
            <p className="sg-empty-body">{loadError}</p>
          </section>
        ) : (
          <EmailSender
            newsletters={newsletters}
            blogs={blogs}
            canTestSend={emailEnv.canTestSend}
            canBroadcast={emailEnv.canBroadcast}
            fromAddress={emailEnv.fromAddress}
          />
        )}

        <section className="sg-table-wrap" aria-label="Mail setup">
          <div className="sg-table-head-bar">
            <strong className="sg-table-title">Mail setup</strong>
            <span className="sg-table-meta">
              Environment configuration (values hidden)
            </span>
          </div>
          <div className="sg-table-scroll">
            <table className="sg-table">
              <thead>
                <tr>
                  <th>Variable</th>
                  <th>Purpose</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {setupItems.map((row) => (
                  <tr key={row.name}>
                    <td className="sg-nowrap">
                      <code className="sg-code">{row.name}</code>
                    </td>
                    <td className="sg-text-muted">{row.detail}</td>
                    <td>
                      <span
                        className={`sg-badge ${
                          row.ready
                            ? "sg-badge-approved"
                            : row.required
                              ? "sg-badge-review"
                              : "sg-badge-neutral"
                        }`}
                      >
                        {row.ready
                          ? "Configured"
                          : row.required
                            ? "Missing"
                            : "Optional"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!emailEnv.canBroadcast && (
            <div className="sg-setup-steps">
              <ol className="sg-steps">
                <li>
                  Verify your sending domain in Resend and create an API key
                  with sending access.
                </li>
                <li>
                  Create a Resend Audience for subscribers and copy its{" "}
                  <code className="sg-code">audienceId</code>.
                </li>
                <li>
                  Add <code className="sg-code">RESEND_API_KEY</code> and{" "}
                  <code className="sg-code">RESEND_AUDIENCE_ID</code> in Vercel
                  (or <code className="sg-code">.env.local</code>) and redeploy.
                </li>
              </ol>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
