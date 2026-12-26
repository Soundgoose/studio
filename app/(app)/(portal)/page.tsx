import Link from "next/link";
import config from "@payload-config";
import { getPayload } from "payload";
import { getAttioLists } from "../../lib/attio";

export const metadata = {
  title: "Soundgoose Studio",
};

export const dynamic = "force-dynamic";

async function getContentCounts() {
  try {
    const payload = await getPayload({ config });
    const [blogs, newsletters] = await Promise.all([
      payload.count({ collection: "posts" }),
      payload.count({ collection: "newsletters" }),
    ]);
    return {
      ok: true as const,
      blogs: blogs.totalDocs,
      newsletters: newsletters.totalDocs,
    };
  } catch {
    return { ok: false as const, blogs: 0, newsletters: 0 };
  }
}

export default async function StudioHomePage() {
  const [counts, attio] = await Promise.all([
    getContentCounts(),
    getAttioLists(),
  ]);

  const emailSubtitle = counts.ok
    ? `${counts.newsletters} ${counts.newsletters === 1 ? "newsletter" : "newsletters"} tracked`
    : "Newsletter broadcasts and status";

  const cmsSubtitle = counts.ok
    ? `${counts.blogs} ${counts.blogs === 1 ? "blog" : "blogs"}, ${counts.newsletters} ${counts.newsletters === 1 ? "newsletter" : "newsletters"}`
    : "Write and publish blogs and newsletters";

  const attioSubtitle =
    attio.status === "ok"
      ? `${attio.lists.length} ${attio.lists.length === 1 ? "list" : "lists"} connected`
      : attio.status === "missing_key"
        ? "Connect ATTIO_API_KEY to view lists"
        : "Connection error";

  return (
    <main
      className="sg-page"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        maxWidth: "960px",
        paddingTop: "3rem",
        paddingBottom: "3rem",
      }}
    >
      <header
        style={{
          marginBottom: "2.5rem",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <img
          src="/brand/Logo-Dark.svg"
          alt="Soundgoose"
          width={196}
          height={49}
          style={{ display: "block", height: "44px", width: "auto" }}
        />
        <h1
          className="sg-page-title"
          style={{ marginTop: "0.9rem", fontSize: "1.75rem" }}
        >
          Soundgoose Studio
        </h1>
        <p
          className="sg-page-subtitle"
          style={{ marginTop: "0.4rem", fontSize: "0.95rem" }}
        >
          Internal studio for content, emails, and CRM lists.
        </p>
      </header>

      <section className="sg-home-tiles" aria-label="Studio sections">
        <Link href="/admin" className="sg-card sg-card-tinted">
          <div>
            <h2 className="sg-card-title">Blogs &amp; Newsletter</h2>
            <p className="sg-card-body">{cmsSubtitle}</p>
          </div>
          <div className="sg-card-footer">
            <span className="sg-card-link">Open editor</span>
          </div>
        </Link>

        <Link href="/broadcasts" className="sg-card">
          <div>
            <h2 className="sg-card-title">Emails</h2>
            <p className="sg-card-body">{emailSubtitle}</p>
          </div>
          <div className="sg-card-footer">
            <span className="sg-card-link">View emails</span>
          </div>
        </Link>

        <Link href="/attio" className="sg-card">
          <div>
            <h2 className="sg-card-title">Attio CRM</h2>
            <p className="sg-card-body">{attioSubtitle}</p>
          </div>
          <div className="sg-card-footer">
            <span
              className={`sg-badge ${
                attio.status === "ok" ? "sg-badge-approved" : "sg-badge-review"
              }`}
            >
              {attio.status === "ok" ? "Connected" : "Setup needed"}
            </span>
            <span className="sg-card-link">Open lists</span>
          </div>
        </Link>
      </section>
    </main>
  );
}
