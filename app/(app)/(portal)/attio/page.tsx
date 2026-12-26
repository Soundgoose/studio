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
            <h1 className="sg-page-title">Attio Lists</h1>
            <p className="sg-page-subtitle">
              View the automated lists synced inside your Attio workspace.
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

        <section className="sg-empty">
          <h2 className="sg-empty-title">Attio is not connected yet</h2>
          <p className="sg-empty-body">
            Add <code className="sg-code">ATTIO_API_KEY</code> in Vercel under{" "}
            <strong>soundgoose-studio</strong> environment variables (you can
            reuse the key from the <strong>soundgoose</strong> project). Once
            set and redeployed, every automated list appears here.
          </p>
          <a
            href="https://app.attio.com"
            target="_blank"
            rel="noopener noreferrer"
            className="sg-btn sg-btn-primary"
          >
            Manage keys in Attio
          </a>
        </section>
      </main>
    );
  }

  if (listsResult.status === "error") {
    return (
      <main className="sg-page">
        <header className="sg-page-header">
          <div>
            <h1 className="sg-page-title">Attio Lists</h1>
            <p className="sg-page-subtitle">
              View the automated lists synced inside your Attio workspace.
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
          <h1 className="sg-page-title">Attio Lists</h1>
          <p className="sg-page-subtitle">
            Live view of automated lists from your Attio workspace.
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
          <nav className="sg-tab-row" aria-label="Attio lists">
            {lists.map((list) => {
              const isSelected = activeList?.id === list.id;
              const slugOrId = list.apiSlug || list.id;
              return (
                <Link
                  key={list.id}
                  href={`/attio?list=${encodeURIComponent(slugOrId)}`}
                  aria-current={isSelected ? "true" : undefined}
                  className={`sg-chip ${isSelected ? "sg-chip-active" : ""}`}
                >
                  {list.name}
                </Link>
              );
            })}
          </nav>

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
                <div style={{ padding: "2rem 1.25rem", color: "var(--sg-slate)" }}>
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
                          <td style={{ whiteSpace: "nowrap", color: "var(--sg-slate)" }}>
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
