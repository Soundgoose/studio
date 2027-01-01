export interface AttioList {
  id: string;
  apiSlug: string;
  name: string;
  parentObject: string[];
  createdAt: string | null;
}

export interface AttioColumn {
  key: string;
  apiSlug: string;
  title: string;
  type: string;
  source: "entry" | "record";
  populatedCount: number;
  isSystem: boolean;
  isDefaultVisible: boolean;
}

export interface AttioEntryRow {
  entryId: string;
  recordId: string;
  parentObject: string | null;
  createdAt: string | null;
  values: Record<string, string>;
  valueParts: Record<string, string[]>;
  attioUrl: string | null;
}

export type AttioScopeStatus = "ok" | "missing_scopes" | "none" | "error";

export type AttioListsResult =
  | {
      status: "ok";
      lists: AttioList[];
      counts: Record<string, number | null>;
    }
  | { status: "missing_key" }
  | { status: "error"; message: string };

export type AttioEntriesResult =
  | {
      status: "ok";
      entries: AttioEntryRow[];
      columns: AttioColumn[];
      totalEntries: number;
      truncated: boolean;
      parentRecordsStatus: AttioScopeStatus;
      workspaceMembersStatus: AttioScopeStatus;
      missingScopes: string[];
      syncedAt: string;
    }
  | { status: "missing_key" }
  | { status: "error"; message: string };

interface AttioAttributeMeta {
  apiSlug: string;
  title: string;
  type: string;
  isArchived: boolean;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const ATTIO_API_BASE = "https://api.attio.com/v2";
const ATTIO_CACHE_TTL_MS = 60_000;
const ATTIO_PAGE_SIZE = 500;
const ATTIO_MAX_ENTRIES = 5_000;
const RECORD_FETCH_CONCURRENCY = 8;

const SYSTEM_ENTRY_SLUGS = new Set(["entry_id", "created_by"]);
const SYSTEM_RECORD_SLUGS = new Set(["record_id", "created_by"]);

const listsCache = new Map<string, CacheEntry<AttioListsResult>>();
const entriesCache = new Map<string, CacheEntry<AttioEntriesResult>>();
const membersCache = new Map<
  string,
  CacheEntry<{ status: AttioScopeStatus; map: Map<string, string> }>
>();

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

function keyFingerprint(apiKey: string): string {
  return `${apiKey.length}:${apiKey.slice(-6)}`;
}

function authHeaders(apiKey: string, jsonBody = false): HeadersInit {
  return jsonBody
    ? {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      }
    : {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      };
}

function isActiveAttioValue(item: Record<string, unknown>): boolean {
  return item.active_until === null || item.active_until === undefined;
}

function extractAttioValueParts(
  rawValues: unknown,
  memberMap: Map<string, string>,
): string[] {
  if (!Array.isArray(rawValues) || rawValues.length === 0) return [];

  const parts: string[] = [];
  const seen = new Set<string>();

  const push = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    parts.push(trimmed);
  };

  for (const item of rawValues) {
    if (!item || typeof item !== "object") continue;
    const v = item as Record<string, unknown>;
    if (!isActiveAttioValue(v)) continue;

    if (typeof v.email_address === "string") {
      push(v.email_address);
    } else if (typeof v.full_name === "string") {
      push(v.full_name);
    } else if (typeof v.phone_number === "string") {
      push(v.phone_number);
    } else if (typeof v.original_phone_number === "string") {
      push(v.original_phone_number);
    } else if (typeof v.currency_value === "number") {
      const code =
        typeof v.currency_code === "string" ? `${v.currency_code} ` : "";
      push(`${code}${v.currency_value.toLocaleString("en-US")}`);
    } else if (
      v.status &&
      typeof v.status === "object" &&
      typeof (v.status as Record<string, unknown>).title === "string"
    ) {
      push(String((v.status as Record<string, unknown>).title));
    } else if (
      v.option &&
      typeof v.option === "object" &&
      typeof (v.option as Record<string, unknown>).title === "string"
    ) {
      push(String((v.option as Record<string, unknown>).title));
    } else if (typeof v.domain === "string") {
      push(v.domain);
    } else if (typeof v.referenced_actor_id === "string") {
      const resolved = memberMap.get(v.referenced_actor_id);
      if (resolved) {
        push(resolved);
      } else if (v.referenced_actor_type === "api-token") {
        push("API integration");
      } else if (v.referenced_actor_type === "system") {
        push("System");
      } else {
        push(`Member (${v.referenced_actor_id.slice(0, 8)})`);
      }
    } else if (
      typeof v.line_1 === "string" ||
      typeof v.locality === "string" ||
      typeof v.region === "string" ||
      typeof v.country_code === "string"
    ) {
      const loc = [v.line_1, v.locality, v.region, v.country_code]
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .join(", ");
      if (loc) push(loc);
    } else if (typeof v.value === "string" || typeof v.value === "number") {
      push(String(v.value));
    } else if (typeof v.value === "boolean") {
      push(v.value ? "Yes" : "No");
    } else if (typeof v.name === "string") {
      push(v.name);
    } else if (typeof v.target_record_id === "string") {
      const obj =
        typeof v.target_object === "string" ? v.target_object : "record";
      push(`${humanizeKey(obj)} (${v.target_record_id.slice(0, 8)})`);
    }
  }

  return parts;
}

export function humanizeKey(slug: string): string {
  return slug
    .replace(/^record\./, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

async function fetchWorkspaceMembers(
  apiKey: string,
  bypassCache = false,
): Promise<{ status: AttioScopeStatus; map: Map<string, string> }> {
  const cacheKey = `${keyFingerprint(apiKey)}:members`;
  if (!bypassCache) {
    const cached = getCached(membersCache, cacheKey);
    if (cached) return cached;
  }

  try {
    const res = await fetch(`${ATTIO_API_BASE}/workspace_members`, {
      headers: authHeaders(apiKey),
      cache: "no-store",
    });

    if (res.status === 401 || res.status === 403) {
      const result = {
        status: "missing_scopes" as const,
        map: new Map<string, string>(),
      };
      setCached(membersCache, cacheKey, result);
      return result;
    }

    if (!res.ok) {
      return { status: "error", map: new Map() };
    }

    const json = (await res.json()) as {
      data?: Array<Record<string, unknown>>;
    };
    const map = new Map<string, string>();
    for (const member of json.data ?? []) {
      const idObj = member.id as Record<string, unknown> | undefined;
      const id =
        typeof idObj?.workspace_member_id === "string"
          ? idObj.workspace_member_id
          : "";
      if (!id) continue;
      const first =
        typeof member.first_name === "string" ? member.first_name.trim() : "";
      const last =
        typeof member.last_name === "string" ? member.last_name.trim() : "";
      const email =
        typeof member.email_address === "string"
          ? member.email_address.trim()
          : "";
      const label = [first, last].filter(Boolean).join(" ") || email || id;
      map.set(id, label);
    }

    const result = { status: "ok" as const, map };
    setCached(membersCache, cacheKey, result);
    return result;
  } catch {
    return { status: "error", map: new Map() };
  }
}

async function fetchListAttributes(
  apiKey: string,
  listIdOrSlug: string,
): Promise<AttioAttributeMeta[]> {
  try {
    const res = await fetch(
      `${ATTIO_API_BASE}/lists/${encodeURIComponent(listIdOrSlug)}/attributes`,
      {
        headers: authHeaders(apiKey),
        cache: "no-store",
      },
    );
    if (!res.ok) return [];

    const json = (await res.json()) as {
      data?: Array<Record<string, unknown>>;
    };
    return (json.data ?? [])
      .map((attr) => ({
        apiSlug: typeof attr.api_slug === "string" ? attr.api_slug : "",
        title:
          typeof attr.title === "string" && attr.title.trim().length > 0
            ? attr.title.trim()
            : humanizeKey(String(attr.api_slug ?? "")),
        type: typeof attr.type === "string" ? attr.type : "text",
        isArchived: Boolean(attr.is_archived),
      }))
      .filter((attr) => attr.apiSlug.length > 0);
  } catch {
    return [];
  }
}

async function fetchObjectAttributes(
  apiKey: string,
  objectSlug: string,
): Promise<{ status: AttioScopeStatus; attributes: AttioAttributeMeta[] }> {
  try {
    const res = await fetch(
      `${ATTIO_API_BASE}/objects/${encodeURIComponent(objectSlug)}/attributes`,
      {
        headers: authHeaders(apiKey),
        cache: "no-store",
      },
    );

    if (res.status === 401 || res.status === 403) {
      return { status: "missing_scopes", attributes: [] };
    }
    if (!res.ok) {
      return { status: "error", attributes: [] };
    }

    const json = (await res.json()) as {
      data?: Array<Record<string, unknown>>;
    };
    const attributes = (json.data ?? [])
      .map((attr) => ({
        apiSlug: typeof attr.api_slug === "string" ? attr.api_slug : "",
        title:
          typeof attr.title === "string" && attr.title.trim().length > 0
            ? attr.title.trim()
            : humanizeKey(String(attr.api_slug ?? "")),
        type: typeof attr.type === "string" ? attr.type : "text",
        isArchived: Boolean(attr.is_archived),
      }))
      .filter((attr) => attr.apiSlug.length > 0);

    return { status: "ok", attributes };
  } catch {
    return { status: "error", attributes: [] };
  }
}

async function fetchParentRecords(
  apiKey: string,
  objectSlug: string,
  recordIds: string[],
): Promise<{
  status: AttioScopeStatus;
  attributes: AttioAttributeMeta[];
  records: Map<string, { values: Record<string, unknown>; webUrl: string | null }>;
}> {
  if (recordIds.length === 0) {
    return { status: "none", attributes: [], records: new Map() };
  }

  const attrResult = await fetchObjectAttributes(apiKey, objectSlug);
  if (attrResult.status === "missing_scopes") {
    return { status: "missing_scopes", attributes: [], records: new Map() };
  }

  const records = new Map<
    string,
    { values: Record<string, unknown>; webUrl: string | null }
  >();
  let authDenied = false;

  const queue = [...recordIds];
  const workers = Array.from(
    { length: Math.min(RECORD_FETCH_CONCURRENCY, queue.length) },
    async () => {
      while (queue.length > 0 && !authDenied) {
        const recordId = queue.shift();
        if (!recordId) break;
        try {
          const res = await fetch(
            `${ATTIO_API_BASE}/objects/${encodeURIComponent(objectSlug)}/records/${encodeURIComponent(recordId)}`,
            {
              headers: authHeaders(apiKey),
              cache: "no-store",
            },
          );
          if (res.status === 401 || res.status === 403) {
            authDenied = true;
            return;
          }
          if (!res.ok) continue;
          const json = (await res.json()) as {
            data?: {
              values?: Record<string, unknown>;
              web_url?: string;
            };
          };
          if (json.data?.values) {
            records.set(recordId, {
              values: json.data.values,
              webUrl:
                typeof json.data.web_url === "string"
                  ? json.data.web_url
                  : null,
            });
          }
        } catch {
          // Ignore individual record fetch failures so the rest of the list still loads
        }
      }
    },
  );

  await Promise.all(workers);

  if (authDenied) {
    return {
      status: "missing_scopes",
      attributes: attrResult.attributes,
      records: new Map(),
    };
  }

  return {
    status: "ok",
    attributes: attrResult.attributes,
    records,
  };
}

async function fetchListEntryCount(
  apiKey: string,
  listIdOrSlug: string,
): Promise<number | null> {
  try {
    let total = 0;
    let offset = 0;
    while (total < ATTIO_MAX_ENTRIES) {
      const res = await fetch(
        `${ATTIO_API_BASE}/lists/${encodeURIComponent(listIdOrSlug)}/entries/query`,
        {
          method: "POST",
          headers: authHeaders(apiKey, true),
          body: JSON.stringify({ limit: ATTIO_PAGE_SIZE, offset }),
          cache: "no-store",
        },
      );
      if (!res.ok) return null;
      const json = (await res.json()) as {
        data?: Array<Record<string, unknown>>;
      };
      const batch = Array.isArray(json.data) ? json.data : [];
      total += batch.length;
      if (batch.length < ATTIO_PAGE_SIZE) break;
      offset += batch.length;
    }
    return total;
  } catch {
    return null;
  }
}

export async function getAttioLists(
  options: { bypassCache?: boolean; includeCounts?: boolean } = {},
): Promise<AttioListsResult> {
  const apiKey = getApiKey();
  if (!apiKey) return { status: "missing_key" };

  const includeCounts = options.includeCounts ?? false;
  const cacheKey = `${keyFingerprint(apiKey)}:lists:${includeCounts ? "with-counts" : "basic"}`;
  if (!options.bypassCache) {
    const cached = getCached(listsCache, cacheKey);
    if (cached) return cached;
  }

  try {
    const res = await fetch(`${ATTIO_API_BASE}/lists`, {
      headers: authHeaders(apiKey),
      cache: "no-store",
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

    const json = (await res.json()) as {
      data?: Array<Record<string, unknown>>;
    };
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

    const counts: Record<string, number | null> = {};
    if (includeCounts) {
      await Promise.all(
        lists.map(async (list) => {
          counts[list.id] = await fetchListEntryCount(
            apiKey,
            list.apiSlug || list.id,
          );
        }),
      );
    }

    const result: AttioListsResult = { status: "ok", lists, counts };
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
  options: { bypassCache?: boolean } = {},
): Promise<AttioEntriesResult> {
  const apiKey = getApiKey();
  if (!apiKey) return { status: "missing_key" };

  const cacheKey = `${keyFingerprint(apiKey)}:entries:${listIdOrSlug}`;
  if (!options.bypassCache) {
    const cached = getCached(entriesCache, cacheKey);
    if (cached) return cached;
  }

  try {
    const [listAttrs, membersResult] = await Promise.all([
      fetchListAttributes(apiKey, listIdOrSlug),
      fetchWorkspaceMembers(apiKey, options.bypassCache),
    ]);

    const rawEntries: Array<Record<string, unknown>> = [];
    let offset = 0;
    let truncated = false;

    while (rawEntries.length < ATTIO_MAX_ENTRIES) {
      const res = await fetch(
        `${ATTIO_API_BASE}/lists/${encodeURIComponent(listIdOrSlug)}/entries/query`,
        {
          method: "POST",
          headers: authHeaders(apiKey, true),
          body: JSON.stringify({ limit: ATTIO_PAGE_SIZE, offset }),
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

      const json = (await res.json()) as {
        data?: Array<Record<string, unknown>>;
      };
      const batch = Array.isArray(json.data) ? json.data : [];
      rawEntries.push(...batch);

      if (batch.length < ATTIO_PAGE_SIZE) break;
      offset += batch.length;
      if (rawEntries.length >= ATTIO_MAX_ENTRIES) {
        truncated = true;
      }
    }

    // Group parent record IDs by parent_object to enrich with People/Companies fields
    const parentIdsByObject = new Map<string, Set<string>>();
    for (const item of rawEntries) {
      const obj =
        typeof item.parent_object === "string" ? item.parent_object : "";
      const rid =
        typeof item.parent_record_id === "string" ? item.parent_record_id : "";
      if (!obj || !rid) continue;
      if (!parentIdsByObject.has(obj)) {
        parentIdsByObject.set(obj, new Set());
      }
      parentIdsByObject.get(obj)!.add(rid);
    }

    const parentDataByObject = new Map<
      string,
      Awaited<ReturnType<typeof fetchParentRecords>>
    >();
    const parentStatuses = await Promise.all(
      Array.from(parentIdsByObject.entries()).map(async ([obj, idSet]) => {
        const res = await fetchParentRecords(apiKey, obj, Array.from(idSet));
        parentDataByObject.set(obj, res);
        return res.status;
      }),
    );

    const parentRecordsStatus: AttioScopeStatus =
      parentIdsByObject.size === 0
        ? "none"
        : parentStatuses.includes("missing_scopes")
          ? "missing_scopes"
          : parentStatuses.includes("error")
            ? "error"
            : "ok";

    const missingScopes: string[] = [];
    if (parentRecordsStatus === "missing_scopes") {
      missingScopes.push(
        "record_permission:read",
        "object_configuration:read",
      );
    }
    if (membersResult.status === "missing_scopes") {
      missingScopes.push("user_management:read");
    }

    // Track populated counts per column
    const populatedCounts = new Map<string, number>();
    const discoveredEntryKeys = new Set<string>();
    const discoveredRecordKeys = new Set<string>();

    const entries: AttioEntryRow[] = rawEntries.map((item) => {
      const idObj = item.id as Record<string, unknown> | undefined;
      const entryId = String(idObj?.entry_id ?? "");
      const recordId =
        typeof item.parent_record_id === "string" ? item.parent_record_id : "";
      const parentObject =
        typeof item.parent_object === "string" ? item.parent_object : null;

      const values: Record<string, string> = {};
      const valueParts: Record<string, string[]> = {};

      // Parent record attributes (e.g. Person name, email, phone, company name, domain)
      let attioUrl: string | null = null;
      if (parentObject && recordId) {
        const parentBundle = parentDataByObject.get(parentObject);
        const rec = parentBundle?.records.get(recordId);
        if (rec) {
          attioUrl = rec.webUrl;
          for (const [slug, raw] of Object.entries(rec.values)) {
            const parts = extractAttioValueParts(raw, membersResult.map);
            if (parts.length > 0) {
              const colKey = `record.${slug}`;
              valueParts[colKey] = parts;
              values[colKey] = parts.join(", ");
              discoveredRecordKeys.add(slug);
              populatedCounts.set(colKey, (populatedCounts.get(colKey) ?? 0) + 1);
            }
          }
        }
      }

      // List entry attributes
      const entryValues = (item.entry_values ?? {}) as Record<string, unknown>;
      for (const [slug, raw] of Object.entries(entryValues)) {
        const parts = extractAttioValueParts(raw, membersResult.map);
        if (parts.length > 0) {
          valueParts[slug] = parts;
          values[slug] = parts.join(", ");
          discoveredEntryKeys.add(slug);
          populatedCounts.set(slug, (populatedCounts.get(slug) ?? 0) + 1);
        }
      }

      return {
        entryId,
        recordId,
        parentObject,
        createdAt:
          typeof item.created_at === "string" ? item.created_at : null,
        values,
        valueParts,
        attioUrl,
      };
    });

    // Build ordered column definitions:
    // 1. Populated parent record identity fields first (name, email, domains, etc.)
    // 2. Entry attributes in Attio's natural metadata order
    // 3. Any extra discovered attributes not present in metadata
    const columns: AttioColumn[] = [];
    const addedKeys = new Set<string>();

    const recordAttrMeta = new Map<string, AttioAttributeMeta>();
    for (const bundle of parentDataByObject.values()) {
      for (const attr of bundle.attributes) {
        if (!recordAttrMeta.has(attr.apiSlug)) {
          recordAttrMeta.set(attr.apiSlug, attr);
        }
      }
    }

    const priorityRecordSlugs = [
      "name",
      "email_addresses",
      "domains",
      "phone_numbers",
      "job_title",
      "company",
    ];

    const addRecordCol = (slug: string) => {
      const colKey = `record.${slug}`;
      if (addedKeys.has(colKey)) return;
      const meta = recordAttrMeta.get(slug);
      const count = populatedCounts.get(colKey) ?? 0;
      if (count === 0) return;
      const isSystem = SYSTEM_RECORD_SLUGS.has(slug);
      addedKeys.add(colKey);
      columns.push({
        key: colKey,
        apiSlug: slug,
        title: meta?.title ?? humanizeKey(slug),
        type: meta?.type ?? "text",
        source: "record",
        populatedCount: count,
        isSystem,
        isDefaultVisible: !isSystem && count > 0,
      });
    };

    for (const slug of priorityRecordSlugs) addRecordCol(slug);
    for (const [slug] of recordAttrMeta) addRecordCol(slug);
    for (const slug of discoveredRecordKeys) addRecordCol(slug);

    // Entry columns in Attio metadata order
    const entryMetaMap = new Map(listAttrs.map((a) => [a.apiSlug, a]));
    for (const attr of listAttrs) {
      const count = populatedCounts.get(attr.apiSlug) ?? 0;
      if (attr.isArchived && count === 0) continue;
      if (addedKeys.has(attr.apiSlug)) continue;
      const isSystem = SYSTEM_ENTRY_SLUGS.has(attr.apiSlug);
      addedKeys.add(attr.apiSlug);
      columns.push({
        key: attr.apiSlug,
        apiSlug: attr.apiSlug,
        title: attr.title,
        type: attr.type,
        source: "entry",
        populatedCount: count,
        isSystem,
        isDefaultVisible: !isSystem && count > 0,
      });
    }

    // Any extra entry keys not in metadata
    for (const slug of discoveredEntryKeys) {
      if (addedKeys.has(slug)) continue;
      const meta = entryMetaMap.get(slug);
      const count = populatedCounts.get(slug) ?? 0;
      const isSystem = SYSTEM_ENTRY_SLUGS.has(slug);
      addedKeys.add(slug);
      columns.push({
        key: slug,
        apiSlug: slug,
        title: meta?.title ?? humanizeKey(slug),
        type: meta?.type ?? "text",
        source: "entry",
        populatedCount: count,
        isSystem,
        isDefaultVisible: !isSystem && count > 0,
      });
    }

    const result: AttioEntriesResult = {
      status: "ok",
      entries,
      columns,
      totalEntries: entries.length,
      truncated,
      parentRecordsStatus,
      workspaceMembersStatus: membersResult.status,
      missingScopes,
      syncedAt: new Date().toISOString(),
    };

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
