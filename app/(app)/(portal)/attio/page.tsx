import Link from "next/link";
import {
  getAttioListEntries,
  getAttioLists,
  humanizeKey,
} from "../../../lib/attio";
import { AttioTable } from "./attio-table";

export const metadata = {
  title: "Attio CRM | Soundgoose Studio",
};

export const dynamic = "force-dynamic";

interface AttioPageProps {
  searchParams: Promise<{ list?: string; refresh?: string }>;
}

export default async function AttioListsPage({ searchParams }: AttioPageProps) {
  const params = await searchParams;
  const bypassCache = params.refresh === "1";
  const listsResult = await getAttioLists({
    bypassCache,
    includeCounts: true,
  });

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
                <code className="sg-code">list_configuration:read</code>,{" "}
                <code className="sg-code">list_entry:read</code>,{" "}
                <code className="sg-code">record_permission:read</code>,{" "}
                <code className="sg-code">object_configuration:read</code>, and{" "}
                <code className="sg-code">user_management:read</code>.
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

  const { lists, counts } = listsResult;
  const preferredSlug = process.env.ATTIO_WAITLIST_LIST_SLUG?.trim();
  const activeList =
    lists.find((l) => l.apiSlug === params.list || l.id === params.list) ||
    lists.find((l) => preferredSlug && l.apiSlug === preferredSlug) ||
    lists[0] ||
    null;

  const entriesResult = activeList
    ? await getAttioListEntries(activeList.apiSlug || activeList.id, {
        bypassCache,
      })
    : null;

  const activeSlugOrId = activeList
    ? activeList.apiSlug || activeList.id
    : "";

  const totalAcrossLists = Object.values(counts).reduce<number>(
    (sum, count) => sum + (typeof count === "number" ? count : 0),
    0,
  );

  return (
    <main className="sg-page">
      <header className="sg-page-header">
        <div>
          <h1 className="sg-page-title">Attio CRM</h1>
          <p className="sg-page-subtitle">
            {lists.length} {lists.length === 1 ? "list" : "lists"}
            {totalAcrossLists > 0
              ? ` · ${totalAcrossLists.toLocaleString("en-US")} total entries`
              : ""}{" "}
            synced from Attio.
          </p>
        </div>
        <div className="sg-actions">
          <Link
            href={
              activeSlugOrId
                ? `/attio?list=${encodeURIComponent(activeSlugOrId)}&refresh=1`
                : "/attio?refresh=1"
            }
            className="sg-btn sg-btn-secondary"
          >
            Refresh
          </Link>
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
              const count = counts[list.id];
              return (
                <Link
                  key={list.id}
                  href={`/attio?list=${encodeURIComponent(slugOrId)}`}
                  className={`sg-card ${
                    isSelected ? "sg-card-tinted sg-card-selected" : ""
                  }`}
                >
                  <div>
                    <div className="sg-attio-card-head">
                      <h2 className="sg-card-title">{list.name}</h2>
                      {typeof count === "number" && (
                        <span className="sg-badge sg-badge-approved">
                          {count.toLocaleString("en-US")}
                        </span>
                      )}
                    </div>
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
            <>
              {entriesResult.missingScopes.length > 0 && (
                <aside className="sg-attio-notice" role="status">
                  <div>
                    <strong>Additional Attio scopes needed for full records</strong>
                    <p>
                      All list entries and attributes are loaded below, but your
                      API key does not have{" "}
                      {entriesResult.missingScopes.map((scope, idx) => (
                        <span key={scope}>
                          {idx > 0 ? ", " : ""}
                          <code className="sg-code">{scope}</code>
                        </span>
                      ))}
                      . Enable them under{" "}
                      <strong>
                        Attio → Workspace Settings → Developers → API Keys →
                        Scopes
                      </strong>{" "}
                      to automatically show{" "}
                      {entriesResult.parentRecordsStatus === "missing_scopes"
                        ? "linked People/Company names, emails, phones, and domains"
                        : ""}
                      {entriesResult.parentRecordsStatus === "missing_scopes" &&
                      entriesResult.workspaceMembersStatus === "missing_scopes"
                        ? " plus "
                        : ""}
                      {entriesResult.workspaceMembersStatus === "missing_scopes"
                        ? "workspace member names for Owner/Added by"
                        : ""}
                      .
                    </p>
                  </div>
                  <a
                    href="https://app.attio.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sg-btn sg-btn-secondary sg-btn-sm"
                  >
                    Manage key
                  </a>
                </aside>
              )}

              <AttioTable
                listName={activeList.name}
                listSlug={activeList.apiSlug || activeList.id}
                entries={entriesResult.entries}
                columns={entriesResult.columns}
                totalEntries={entriesResult.totalEntries}
                truncated={entriesResult.truncated}
              />
            </>
          )}
        </>
      )}
    </main>
  );
}
