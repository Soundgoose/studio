import Link from "next/link";
import {
  getAttioListEntries,
  getAttioLists,
  humanizeKey,
} from "../../../lib/attio";

export const metadata = {
  title: "Attio CRM | Soundgoose Studio",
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
            <h1 className="sg-page-title">Attio CRM</h1>
            <p className="sg-page-subtitle">Workspace lists from Attio.</p>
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
            <h2 className="sg-card-title">Connect Attio</h2>
            <p className="sg-card-body sg-card-body-spaced">
              Set <code className="sg-code">ATTIO_API_KEY</code> to load your
              Attio lists here.
            </p>
            <ol className="sg-steps">
              <li>
                In Attio, open{" "}
                <strong>Workspace Settings → Developers → API Keys</strong> and
                create a token with{" "}
                <code className="sg-code">list_configuration:read</code> and{" "}
                <code className="sg-code">list_entry:read</code>.
              </li>
              <li>
                In Vercel, add <code className="sg-code">ATTIO_API_KEY</code> to{" "}
                <strong>Production</strong> and <strong>Preview</strong>{" "}
                environment variables.
              </li>
              <li>Redeploy.</li>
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
            <h1 className="sg-page-title">Attio CRM</h1>
            <p className="sg-page-subtitle">Workspace lists from Attio.</p>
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
    lists.find((l) => l.apiSlug === params.list || l.id === params.list) ||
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
          <h1 className="sg-page-title">Attio CRM</h1>
          <p className="sg-page-subtitle">
            {lists.length} {lists.length === 1 ? "list" : "lists"} synced from
            Attio.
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
          <h2 className="sg-empty-title">No lists found</h2>
          <p className="sg-empty-body">
            The token connected, but no Attio lists are visible to it.
          </p>
        </section>
      ) : (
        <>
          <section className="sg-grid" aria-label="Attio lists">
            {lists.map((list) => {
              const isSelected = activeList?.id === list.id;
              const slugOrId = list.apiSlug || list.id;
              return (
                <Link
                  key={list.id}
                  href={`/attio?list=${encodeURIComponent(slugOrId)}`}
                  className={`sg-card ${
                    isSelected ? "sg-card-tinted sg-card-selected" : ""
                  }`}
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
                  <strong className="sg-table-title">{activeList.name}</strong>
                  {activeList.apiSlug && (
                    <span className="sg-table-slug">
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
                <div className="sg-table-empty">No entries yet.</div>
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
                              <td key={col}>{entry.values[col] || "—"}</td>
                            ))
                          ) : (
                            <td>
                              <code className="sg-code">
                                {entry.recordId || entry.entryId}
                              </code>
                            </td>
                          )}
                          <td className="sg-nowrap sg-text-muted">
                            {formatDate(entry.createdAt) || "—"}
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
