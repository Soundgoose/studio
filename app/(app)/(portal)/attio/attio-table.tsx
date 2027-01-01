"use client";

import { useEffect, useMemo, useState } from "react";
import type { AttioColumn, AttioEntryRow } from "../../../lib/attio";

interface AttioTableProps {
  listName: string;
  listSlug: string;
  entries: AttioEntryRow[];
  columns: AttioColumn[];
  totalEntries: number;
  truncated: boolean;
}

type SortDir = "asc" | "desc";

function formatDateValue(raw: string, includeTime = false): string {
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  if (includeTime) {
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isSafeHttpUrl(val: string): boolean {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function statusTone(title: string): string {
  const lower = title.toLowerCase();
  if (
    lower.includes("won") ||
    lower.includes("complete") ||
    lower.includes("onboard") ||
    lower.includes("active") ||
    lower.includes("paid") ||
    lower.includes("commit") ||
    lower.includes("sent") ||
    lower.includes("delivered")
  ) {
    return "sg-badge sg-badge-approved";
  }
  if (
    lower.includes("follow") ||
    lower.includes("pending") ||
    lower.includes("plan") ||
    lower.includes("progress") ||
    lower.includes("contact") ||
    lower.includes("replied") ||
    lower.includes("error") ||
    lower.includes("fail") ||
    lower.includes("bounce")
  ) {
    return "sg-badge sg-badge-review";
  }
  return "sg-badge sg-badge-neutral";
}

function renderCellContent(
  entry: AttioEntryRow,
  col: AttioColumn,
  expanded = false,
) {
  const raw = entry.values[col.key];
  const parts = entry.valueParts[col.key] ?? (raw ? [raw] : []);

  if (!raw || parts.length === 0) {
    return <span className="sg-text-muted">—</span>;
  }

  if (col.type === "status") {
    return (
      <div className="sg-attio-pills">
        {parts.map((part) => (
          <span key={part} className={statusTone(part)}>
            {part}
          </span>
        ))}
      </div>
    );
  }

  if (col.type === "select") {
    return (
      <div className="sg-attio-pills">
        {parts.map((part) => (
          <span key={part} className="sg-badge sg-badge-neutral">
            {part}
          </span>
        ))}
      </div>
    );
  }

  if (col.type === "email-address") {
    return (
      <div className="sg-attio-stack">
        {parts.map((email) => (
          <a
            key={email}
            href={`mailto:${email}`}
            className="sg-card-link"
            onClick={(e) => e.stopPropagation()}
          >
            {email}
          </a>
        ))}
      </div>
    );
  }

  if (col.type === "domain") {
    return (
      <div className="sg-attio-stack">
        {parts.map((domain) => (
          <a
            key={domain}
            href={`https://${domain.replace(/^https?:\/\//, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="sg-card-link"
            onClick={(e) => e.stopPropagation()}
          >
            {domain}
          </a>
        ))}
      </div>
    );
  }

  if (col.type === "date") {
    return (
      <span className="sg-nowrap">
        {parts.map((p) => formatDateValue(p, false)).join(", ")}
      </span>
    );
  }

  if (col.type === "timestamp") {
    return (
      <span className="sg-nowrap sg-text-muted">
        {parts.map((p) => formatDateValue(p, expanded)).join(", ")}
      </span>
    );
  }

  if (isSafeHttpUrl(raw) && !raw.includes(" ")) {
    return (
      <a
        href={raw}
        target="_blank"
        rel="noopener noreferrer"
        className="sg-card-link sg-attio-url"
        onClick={(e) => e.stopPropagation()}
      >
        {raw}
      </a>
    );
  }

  if (expanded) {
    return <span className="sg-attio-full-text">{raw}</span>;
  }

  if (raw.length > 72) {
    return (
      <span className="sg-attio-clamp" title={raw}>
        {raw}
      </span>
    );
  }

  return <span>{raw}</span>;
}

export function AttioTable({
  listName,
  listSlug,
  entries,
  columns,
  totalEntries,
  truncated,
}: AttioTableProps) {
  const defaultColumnKeys = useMemo(
    () => columns.filter((c) => c.isDefaultVisible).map((c) => c.key),
    [columns],
  );
  const allColumnKeys = useMemo(() => columns.map((c) => c.key), [columns]);

  const [query, setQuery] = useState("");
  const [showAllColumns, setShowAllColumns] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<string[] | null>(null);
  const [columnMenuOpen, setColumnMenuOpen] = useState(false);
  const [sortKey, setSortKey] = useState<string>("created_at");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [activeEntry, setActiveEntry] = useState<AttioEntryRow | null>(null);

  const visibleColumnKeys = useMemo(() => {
    if (selectedKeys !== null) return selectedKeys;
    return showAllColumns ? allColumnKeys : defaultColumnKeys;
  }, [selectedKeys, showAllColumns, allColumnKeys, defaultColumnKeys]);

  const visibleColumns = useMemo(() => {
    const keySet = new Set(visibleColumnKeys);
    return columns.filter((c) => keySet.has(c.key));
  }, [columns, visibleColumnKeys]);

  const filteredEntries = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const matched = !trimmed
      ? entries
      : entries.filter((entry) => {
          if (entry.recordId.toLowerCase().includes(trimmed)) return true;
          if (entry.entryId.toLowerCase().includes(trimmed)) return true;
          for (const val of Object.values(entry.values)) {
            if (val.toLowerCase().includes(trimmed)) return true;
          }
          return false;
        });

    const sorted = [...matched].sort((a, b) => {
      const av =
        sortKey === "created_at"
          ? a.values.created_at || a.createdAt || ""
          : a.values[sortKey] || "";
      const bv =
        sortKey === "created_at"
          ? b.values.created_at || b.createdAt || ""
          : b.values[sortKey] || "";

      if (!av && !bv) return 0;
      if (!av) return 1;
      if (!bv) return -1;

      const sortCol = columns.find((c) => c.key === sortKey);
      let cmp = 0;
      if (
        sortKey === "created_at" ||
        sortCol?.type === "date" ||
        sortCol?.type === "timestamp"
      ) {
        const at = Date.parse(av);
        const bt = Date.parse(bv);
        cmp =
          !Number.isNaN(at) && !Number.isNaN(bt)
            ? at - bt
            : av.localeCompare(bv);
      } else if (sortCol?.type === "number" || sortCol?.type === "currency") {
        const an = Number(av.replace(/[^0-9.-]/g, ""));
        const bn = Number(bv.replace(/[^0-9.-]/g, ""));
        cmp =
          !Number.isNaN(an) && !Number.isNaN(bn)
            ? an - bn
            : av.localeCompare(bv);
      } else {
        cmp = av.localeCompare(bv, undefined, { sensitivity: "base" });
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return sorted;
  }, [entries, query, sortKey, sortDir, columns]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activeEntry) setActiveEntry(null);
        else if (columnMenuOpen) setColumnMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeEntry, columnMenuOpen]);

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function toggleColumn(key: string) {
    const base = visibleColumnKeys;
    const next = base.includes(key)
      ? base.filter((k) => k !== key)
      : [...base, key];
    setSelectedKeys(next);
  }

  function handleExportCsv() {
    const exportCols =
      visibleColumns.length > 0 ? visibleColumns : columns;
    const header = [
      ...exportCols.map((c) => escapeCsvCell(c.title)),
      "Entry ID",
      "Parent Record ID",
    ].join(",");

    const lines = filteredEntries.map((entry) =>
      [
        ...exportCols.map((c) => escapeCsvCell(entry.values[c.key] ?? "")),
        escapeCsvCell(entry.entryId),
        escapeCsvCell(entry.recordId),
      ].join(","),
    );

    const csv = [header, ...lines].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${listSlug || "attio-list"}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const recordColumns = columns.filter((c) => c.source === "record");
  const entryColumns = columns.filter((c) => c.source === "entry");

  return (
    <>
      <section className="sg-table-wrap">
        <div className="sg-table-head-bar">
          <div>
            <strong className="sg-table-title">{listName}</strong>
            {listSlug && (
              <span className="sg-table-slug">
                <code className="sg-code">{listSlug}</code>
              </span>
            )}
          </div>
          <div className="sg-attio-head-meta">
            <span className="sg-badge sg-badge-approved">
              {filteredEntries.length === totalEntries
                ? `${totalEntries} ${totalEntries === 1 ? "entry" : "entries"}`
                : `${filteredEntries.length} of ${totalEntries} entries`}
              {truncated ? " (cap 5,000)" : ""}
            </span>
            <span className="sg-badge sg-badge-neutral">
              {visibleColumns.length} of {columns.length} columns
            </span>
          </div>
        </div>

        <div className="sg-attio-toolbar">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all fields, notes, channels, IDs…"
            className="sg-input sg-attio-search"
            aria-label="Search entries"
          />

          <div className="sg-attio-toolbar-actions">
            <button
              type="button"
              className={`sg-chip ${!showAllColumns && selectedKeys === null ? "sg-chip-active" : ""}`}
              onClick={() => {
                setShowAllColumns(false);
                setSelectedKeys(null);
              }}
            >
              Active fields ({defaultColumnKeys.length})
            </button>
            <button
              type="button"
              className={`sg-chip ${showAllColumns && selectedKeys === null ? "sg-chip-active" : ""}`}
              onClick={() => {
                setShowAllColumns(true);
                setSelectedKeys(null);
              }}
            >
              All fields ({columns.length})
            </button>

            <div className="sg-attio-colpicker">
              <button
                type="button"
                className="sg-btn sg-btn-secondary sg-btn-sm"
                onClick={() => setColumnMenuOpen((open) => !open)}
                aria-expanded={columnMenuOpen}
              >
                Columns
              </button>
              {columnMenuOpen && (
                <div
                  className="sg-attio-colmenu"
                  role="dialog"
                  aria-label="Choose columns"
                >
                  <div className="sg-attio-colmenu-head">
                    <span>Toggle columns</span>
                    <button
                      type="button"
                      className="sg-card-link"
                      onClick={() => setColumnMenuOpen(false)}
                    >
                      Done
                    </button>
                  </div>
                  <div className="sg-attio-colmenu-list">
                    {recordColumns.length > 0 && (
                      <div className="sg-attio-colmenu-group">
                        Record fields
                      </div>
                    )}
                    {recordColumns.map((col) => (
                      <label key={col.key} className="sg-attio-colmenu-item">
                        <input
                          type="checkbox"
                          checked={visibleColumnKeys.includes(col.key)}
                          onChange={() => toggleColumn(col.key)}
                        />
                        <span>{col.title}</span>
                        <span className="sg-text-muted">
                          {col.populatedCount}/{totalEntries}
                        </span>
                      </label>
                    ))}
                    {entryColumns.length > 0 && (
                      <div className="sg-attio-colmenu-group">
                        List attributes
                      </div>
                    )}
                    {entryColumns.map((col) => (
                      <label key={col.key} className="sg-attio-colmenu-item">
                        <input
                          type="checkbox"
                          checked={visibleColumnKeys.includes(col.key)}
                          onChange={() => toggleColumn(col.key)}
                        />
                        <span>{col.title}</span>
                        <span className="sg-text-muted">
                          {col.populatedCount}/{totalEntries}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="sg-btn sg-btn-secondary sg-btn-sm"
              onClick={handleExportCsv}
              disabled={filteredEntries.length === 0}
            >
              Export CSV
            </button>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="sg-table-empty">
            {query.trim()
              ? `No entries match "${query.trim()}".`
              : "No entries yet."}
          </div>
        ) : (
          <div className="sg-table-scroll sg-attio-table-scroll">
            <table className="sg-table sg-attio-table">
              <thead>
                <tr>
                  <th className="sg-attio-row-num">#</th>
                  {visibleColumns.length > 0 ? (
                    visibleColumns.map((col) => {
                      const isSorted = sortKey === col.key;
                      return (
                        <th key={col.key}>
                          <button
                            type="button"
                            className="sg-attio-sort-btn"
                            onClick={() => handleSort(col.key)}
                          >
                            <span>{col.title}</span>
                            {col.source === "record" && (
                              <span className="sg-attio-source-dot" title="Parent record field">
                                •
                              </span>
                            )}
                            <span className="sg-attio-sort-ind">
                              {isSorted ? (sortDir === "asc" ? "↑" : "↓") : ""}
                            </span>
                          </button>
                        </th>
                      );
                    })
                  ) : (
                    <th>Record ID</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry, idx) => (
                  <tr
                    key={entry.entryId || `${entry.recordId}-${idx}`}
                    className="sg-attio-row"
                    onClick={() => setActiveEntry(entry)}
                  >
                    <td className="sg-attio-row-num sg-text-muted">
                      {idx + 1}
                    </td>
                    {visibleColumns.length > 0 ? (
                      visibleColumns.map((col) => (
                        <td key={col.key} className="sg-attio-cell">
                          {renderCellContent(entry, col)}
                        </td>
                      ))
                    ) : (
                      <td>
                        <code className="sg-code">
                          {entry.recordId || entry.entryId}
                        </code>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {activeEntry && (
        <div
          className="sg-attio-drawer-backdrop"
          onClick={() => setActiveEntry(null)}
          role="presentation"
        >
          <aside
            className="sg-attio-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Entry details"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sg-attio-drawer-head">
              <div>
                <h2 className="sg-card-title">
                  {activeEntry.values["record.name"] ||
                    activeEntry.values.artist_name ||
                    activeEntry.values["record.email_addresses"] ||
                    activeEntry.values["record.domains"] ||
                    listName}
                </h2>
                <p className="sg-hint">
                  Entry ID:{" "}
                  <code className="sg-code">{activeEntry.entryId}</code>
                </p>
              </div>
              <button
                type="button"
                className="sg-btn sg-btn-secondary sg-btn-sm"
                onClick={() => setActiveEntry(null)}
              >
                Close
              </button>
            </div>

            <div className="sg-attio-drawer-body">
              {recordColumns.length > 0 && (
                <div className="sg-attio-drawer-section">
                  <h3 className="sg-attio-drawer-label">Parent Record</h3>
                  <dl className="sg-attio-dl">
                    {recordColumns.map((col) => (
                      <div key={col.key} className="sg-attio-dl-row">
                        <dt>{col.title}</dt>
                        <dd>{renderCellContent(activeEntry, col, true)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="sg-attio-drawer-section">
                <h3 className="sg-attio-drawer-label">List Attributes</h3>
                <dl className="sg-attio-dl">
                  {entryColumns.map((col) => (
                    <div key={col.key} className="sg-attio-dl-row">
                      <dt>{col.title}</dt>
                      <dd>{renderCellContent(activeEntry, col, true)}</dd>
                    </div>
                  ))}
                  <div className="sg-attio-dl-row">
                    <dt>Parent Record ID</dt>
                    <dd>
                      <code className="sg-code">
                        {activeEntry.recordId || "—"}
                      </code>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="sg-attio-drawer-foot">
              <a
                href={activeEntry.attioUrl || "https://app.attio.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="sg-btn sg-btn-primary"
              >
                Open in Attio
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
