import Link from "next/link";
import {
  getAttioListEntries,
  getAttioLists,
  humanizeKey,
} from "../../../lib/attio";

export const metadata = {
  title: "Attio Lists | Soundgoose Studio",
};

export const dynamic = "force-dynamic";

interface AttioPageProps {
  searchParams: Promise<{ list?: string }>;
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function AttioListsPage({ searchParams }: AttioPageProps) {
  const params = await searchParams;
  const listsResult = await getAttioLists();

  if (listsResult.status === "missing_key") {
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
            <h1 className="sg-page-title">Attio CRM</h1>
            <p className="sg-page-subtitle">
              All automated lists from your Attio workspace appear here once
              connected.
            </p>
          </div>
          <div className="sg-actions">
            <a
              href="https://app.attio.com"
              target="_blank"
              rel="noopener noreferrer"
              className="sg-btn sg-btn-secondary"
            >
              Open Attio
            </a>
          </div>
        </header>

        <section className="sg-card sg-card-tinted">
          <div>
            <h2 className="sg-card-title">Connect Attio to load your lists</h2>
            <p className="sg-card-body" style={{ marginBottom: "1rem" }}>
              This project does not have{" "}
              <code className="sg-code">ATTIO_API_KEY</code> set on Vercel yet.
              As soon as you add it, Studio automatically fetches every list in
              Attio (new lists appear here without any code changes).
            </p>
            <ol
              style={{
                paddingLeft: "1.25rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.55rem",
                fontSize: "0.9rem",
                color: "var(--sg-navy)",
                lineHeight: 1.5,
              }}
            >
              <li>
                In Attio, open{" "}
                <strong>Workspace Settings → Developers → API Keys</strong> and
                copy or create a token with{" "}
                <code className="sg-code">list_configuration:read</code> and{" "}
                <code className="sg-code">list_entry:read</code> scopes.
              </li>
              <li>
                In Vercel, open{" "}
                <strong>
                  soundgoose-studio → Settings → Environment Variables
                </strong>{" "}
                and add <code className="sg-code">ATTIO_API_KEY</code> for{" "}
                <strong>Production</strong> and <strong>Preview</strong>.
              </li>
              <li>
                Redeploy the latest build (or push a change). Every list created
                or automated in Attio will show up here immediately.
              </li>
            </ol>
          </div>
          <div className="sg-card-footer">
            <span className="sg-badge sg-badge-review">Needs API key</span>
            <a
              href="https://vercel.com/rachit-agarwals-projects-609361b3/soundgoose-studio/settings/environment-variables"
              target="_blank"
              rel="noopener noreferrer"
              className="sg-btn sg-btn-primary"
            >
              Open Vercel Env Vars
            </a>
          </div>
        </section>
      </main>
    );
  }

  if (listsResult.status === "error") {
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
            <h1 className="sg-page-title">Attio CRM</h1>
            <p className="sg-page-subtitle">
              All automated lists from your Attio workspace.
            </p>
          </div>
        </header>

        <section className="sg-empty">
          <h2 className="sg-empty-title">Could not load Attio lists</h2>
          <p className="sg-empty-body">{listsResult.message}</p>
          <Link href="/attio" className="sg-btn sg-btn-primary">
            Try again
          </Link>
        </section>
      </main>
    );
  }

  const { lists } = listsResult;
  const preferredSlug = process.env.ATTIO_WAITLIST_LIST_SLUG?.trim();
  const activeList =
    lists.find(
      (l) => l.apiSlug === params.list || l.id === params.list,
    ) ||
    lists.find((l) => preferredSlug && l.apiSlug === preferredSlug) ||
    lists[0] ||
    null;

  const entriesResult = activeList
    ? await getAttioListEntries(activeList.apiSlug || activeList.id, 50)
    : null;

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
          <h1 className="sg-page-title">Attio CRM</h1>
          <p className="sg-page-subtitle">
            {lists.length} {lists.length === 1 ? "list" : "lists"} synced
            directly from your Attio workspace. Any new list you create in Attio
            appears here automatically.
          </p>
        </div>
        <div className="sg-actions">
          <a
            href="https://app.attio.com"
            target="_blank"
            rel="noopener noreferrer"
            className="sg-btn sg-btn-secondary"
          >
            Open Attio
          </a>
        </div>
      </header>

      {lists.length === 0 ? (
        <section className="sg-empty">
          <h2 className="sg-empty-title">No lists found in Attio</h2>
          <p className="sg-empty-body">
            Your Attio key connected, but this workspace has no lists visible to
            the token yet.
          </p>
        </section>
      ) : (
        <>
          <section
            className="sg-grid"
            aria-label="All Attio lists"
            style={{ marginBottom: "2rem" }}
          >
            {lists.map((list) => {
              const isSelected = activeList?.id === list.id;
              const slugOrId = list.apiSlug || list.id;
              return (
                <Link
                  key={list.id}
                  href={`/attio?list=${encodeURIComponent(slugOrId)}`}
                  className={`sg-card ${isSelected ? "sg-card-tinted" : ""}`}
                  style={{
                    borderColor: isSelected ? "var(--sg-action)" : undefined,
                  }}
                >
                  <div>
                    <h2 className="sg-card-title">{list.name}</h2>
                    <p className="sg-card-body">
                      {list.apiSlug ? (
                        <code className="sg-code">{list.apiSlug}</code>
                      ) : (
                        "Attio list"
                      )}
                    </p>
                  </div>
                  <div className="sg-card-footer">
                    <span className="sg-badge sg-badge-neutral">
                      {list.parentObject.length > 0
                        ? list.parentObject.map(humanizeKey).join(", ")
                        : "Records"}
                    </span>
                    <span className="sg-card-link">
                      {isSelected ? "Viewing" : "View entries"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </section>

          {activeList && entriesResult?.status === "error" && (
            <section className="sg-empty">
              <h2 className="sg-empty-title">
                Could not load entries for {activeList.name}
              </h2>
              <p className="sg-empty-body">{entriesResult.message}</p>
            </section>
          )}

          {activeList && entriesResult?.status === "ok" && (
            <section className="sg-table-wrap">
              <div className="sg-table-head-bar">
                <div>
                  <strong style={{ color: "var(--sg-navy)" }}>
                    {activeList.name}
                  </strong>
                  {activeList.apiSlug && (
                    <span
                      style={{
                        marginLeft: "0.6rem",
                        fontSize: "0.8rem",
                        color: "var(--sg-slate)",
                      }}
                    >
                      <code className="sg-code">{activeList.apiSlug}</code>
                    </span>
                  )}
                </div>
                <span className="sg-badge sg-badge-approved">
                  {entriesResult.entries.length}{" "}
                  {entriesResult.entries.length === 1 ? "entry" : "entries"}
                  {entriesResult.entries.length === 50 ? " (first 50)" : ""}
                </span>
              </div>

              {entriesResult.entries.length === 0 ? (
                <div
                  style={{
                    padding: "2rem 1.25rem",
                    color: "var(--sg-slate)",
                  }}
                >
                  No entries in this list yet.
                </div>
              ) : (
                <div className="sg-table-scroll">
                  <table className="sg-table">
                    <thead>
                      <tr>
                        {entriesResult.columns.length > 0 ? (
                          entriesResult.columns.map((col) => (
                            <th key={col}>{humanizeKey(col)}</th>
                          ))
                        ) : (
                          <th>Record ID</th>
                        )}
                        <th>Added</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entriesResult.entries.map((entry) => (
                        <tr key={entry.entryId}>
                          {entriesResult.columns.length > 0 ? (
                            entriesResult.columns.map((col) => (
                              <td key={col}>{entry.values[col] || ""}</td>
                            ))
                          ) : (
                            <td>
                              <code className="sg-code">
                                {entry.recordId || entry.entryId}
                              </code>
                            </td>
                          )}
                          <td
                            style={{
                              whiteSpace: "nowrap",
                              color: "var(--sg-slate)",
                            }}
                          >
                            {formatDate(entry.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}
