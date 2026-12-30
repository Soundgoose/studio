export interface AttioList {
  id: string;
  apiSlug: string;
  name: string;
  parentObject: string[];
  createdAt: string | null;
}

export interface AttioEntryRow {
  entryId: string;
  recordId: string;
  createdAt: string | null;
  values: Record<string, string>;
}

export type AttioListsResult =
  | { status: "ok"; lists: AttioList[] }
  | { status: "missing_key" }
  | { status: "error"; message: string };

export type AttioEntriesResult =
  | { status: "ok"; entries: AttioEntryRow[]; columns: string[] }
  | { status: "missing_key" }
  | { status: "error"; message: string };

const ATTIO_API_BASE = "https://api.attio.com/v2";
const ATTIO_CACHE_TTL_MS = 60_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const listsCache = new Map<string, CacheEntry<AttioListsResult>>();
const entriesCache = new Map<string, CacheEntry<AttioEntriesResult>>();

function getCached<T>(
  store: Map<string, CacheEntry<T>>,
  key: string,
): T | null {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    store.delete(key);
    return null;
  }
  return hit.value;
}

function setCached<T>(
  store: Map<string, CacheEntry<T>>,
  key: string,
  value: T,
): void {
  store.set(key, { value, expiresAt: Date.now() + ATTIO_CACHE_TTL_MS });
}

function getApiKey(): string | null {
  const key = process.env.ATTIO_API_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

function formatAttioValue(rawValues: unknown): string {
  if (!Array.isArray(rawValues) || rawValues.length === 0) return "";

  const parts: string[] = [];
  for (const item of rawValues) {
    if (!item || typeof item !== "object") continue;
    const v = item as Record<string, unknown>;

    if (typeof v.email_address === "string") {
      parts.push(v.email_address);
    } else if (typeof v.full_name === "string") {
      parts.push(v.full_name);
    } else if (typeof v.value === "string" || typeof v.value === "number") {
      parts.push(String(v.value));
    } else if (typeof v.value === "boolean") {
      parts.push(v.value ? "Yes" : "No");
    } else if (
      v.status &&
      typeof v.status === "object" &&
      typeof (v.status as Record<string, unknown>).title === "string"
    ) {
      parts.push(String((v.status as Record<string, unknown>).title));
    } else if (
      v.option &&
      typeof v.option === "object" &&
      typeof (v.option as Record<string, unknown>).title === "string"
    ) {
      parts.push(String((v.option as Record<string, unknown>).title));
    } else if (typeof v.domain === "string") {
      parts.push(v.domain);
    } else if (typeof v.name === "string") {
      parts.push(v.name);
    }
  }

  return parts.join(", ");
}

function humanizeKey(slug: string): string {
  return slug
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export async function getAttioLists(): Promise<AttioListsResult> {
  const apiKey = getApiKey();
  if (!apiKey) return { status: "missing_key" };

  const cacheKey = `${apiKey.length}:${apiKey.slice(-6)}:lists`;
  const cached = getCached(listsCache, cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${ATTIO_API_BASE}/lists`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      return {
        status: "error",
        message:
          res.status === 401
            ? "Attio rejected ATTIO_API_KEY (401 Unauthorized). Check the key value and list_configuration:read scope."
            : `Attio returned HTTP ${res.status} while loading lists.`,
      };
    }

    const json = (await res.json()) as { data?: Array<Record<string, unknown>> };
    const rawLists = Array.isArray(json.data) ? json.data : [];

    const lists: AttioList[] = rawLists.map((item) => {
      const idObj = item.id as Record<string, unknown> | undefined;
      return {
        id: String(idObj?.list_id ?? ""),
        apiSlug: String(item.api_slug ?? ""),
        name: String(item.name ?? item.api_slug ?? "Untitled list"),
        parentObject: Array.isArray(item.parent_object)
          ? item.parent_object.map(String)
          : [],
        createdAt:
          typeof item.created_at === "string" ? item.created_at : null,
      };
    });

    const result: AttioListsResult = { status: "ok", lists };
    setCached(listsCache, cacheKey, result);
    return result;
  } catch (err) {
    return {
      status: "error",
      message:
        err instanceof Error
          ? err.message
          : "Network error while connecting to Attio.",
    };
  }
}

export async function getAttioListEntries(
  listIdOrSlug: string,
  limit = 50,
): Promise<AttioEntriesResult> {
  const apiKey = getApiKey();
  if (!apiKey) return { status: "missing_key" };

  const cacheKey = `${apiKey.length}:${apiKey.slice(-6)}:entries:${listIdOrSlug}:${limit}`;
  const cached = getCached(entriesCache, cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(
      `${ATTIO_API_BASE}/lists/${encodeURIComponent(listIdOrSlug)}/entries/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ limit, offset: 0 }),
        cache: "no-store",
      },
    );

    if (!res.ok) {
      return {
        status: "error",
        message:
          res.status === 401 || res.status === 403
            ? `Attio denied access to this list (HTTP ${res.status}). Ensure the token has list_entry:read scope.`
            : `Attio returned HTTP ${res.status} while loading entries.`,
      };
    }

    const json = (await res.json()) as { data?: Array<Record<string, unknown>> };
    const rawEntries = Array.isArray(json.data) ? json.data : [];

    const columnSet = new Set<string>();
    const entries: AttioEntryRow[] = rawEntries.map((item) => {
      const idObj = item.id as Record<string, unknown> | undefined;
      const entryValues = (item.entry_values ?? {}) as Record<string, unknown>;
      const values: Record<string, string> = {};

      for (const [key, raw] of Object.entries(entryValues)) {
        const formatted = formatAttioValue(raw);
        if (formatted) {
          values[key] = formatted;
          columnSet.add(key);
        }
      }

      return {
        entryId: String(idObj?.entry_id ?? ""),
        recordId: String(item.parent_record_id ?? ""),
        createdAt:
          typeof item.created_at === "string" ? item.created_at : null,
        values,
      };
    });

    const columns = Array.from(columnSet).slice(0, 6);
    const result: AttioEntriesResult = { status: "ok", entries, columns };
    setCached(entriesCache, cacheKey, result);
    return result;
  } catch (err) {
    return {
      status: "error",
      message:
        err instanceof Error
          ? err.message
          : "Network error while loading Attio entries.",
    };
  }
}

export { humanizeKey };
