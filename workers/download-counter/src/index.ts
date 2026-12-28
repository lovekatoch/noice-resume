interface Env {
  DOWNLOAD_COUNTER_KV: KVNamespace;
  TRAFFIC_DB: D1Database;
  PUBLIC_URL: string;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(
    statements: D1PreparedStatement[]
  ): Promise<Array<{ results: T[] }>>;
}

interface StatsResponse {
  total: number;
  today: number;
  thisWeek: number;
  thisMonth: number;
  templates: Record<string, number>;
}

interface IncrementPayload {
  template?: string;
  fileType?: string;
}

interface ViewPayload {
  path?: string;
  referrer?: string;
  source?: string;
}

interface EventPayload {
  name?: string;
  path?: string;
  source?: string;
  props?: Record<string, unknown>;
}

interface TrafficStats {
  total: number;
  today: number;
  thisWeek: number;
  thisMonth: number;
  topPaths: Array<{ path: string; views: number }>;
  topReferrers: Array<{ referrer: string; views: number }>;
  topCountries: Array<{ country: string; views: number }>;
  topSources: Array<{ source: string; views: number }>;
  events: Array<{ name: string; count: number }>;
  downloadsBySource: Array<{ source: string; downloads: number }>;
  daily: Array<{ day: string; views: number }>;
}

const TRAFFIC_EDGE_CACHE_KEY = "https://download-counter.internal/traffic";
const TRAFFIC_CACHE_SECONDS = 30;

type ExecutionContextLike = {
  waitUntil(promise: Promise<unknown>): void;
};

const TEMPLATE_INDEX_KEY = "index:templates";
const TEMPLATE_PREFIX = "template:";
const STATS_EDGE_CACHE_KEY = "https://download-counter.internal/stats";
const STATS_MAX_AGE_SECONDS = 30;
const DAILY_TTL_SECONDS = 7776000;

function getDateKey(date?: Date): string {
  const d = date || new Date();
  return d.toISOString().slice(0, 10);
}

function getWeekKey(date?: Date): string {
  const d = date || new Date();
  const startOfWeek = new Date(d);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  startOfWeek.setDate(diff);
  return startOfWeek.toISOString().slice(0, 10);
}

function getMonthKey(date?: Date): string {
  const d = date || new Date();
  return d.toISOString().slice(0, 7);
}

function parseCount(raw: string | null | undefined): number {
  const parsed = parseInt(raw || "0", 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isAllowedOrigin(origin: string): boolean {
  let hostname = "";
  try {
    hostname = new URL(origin).hostname.toLowerCase();
  } catch {
    hostname = origin.toLowerCase();
  }
  const exactHosts = new Set(["noiceresume.com", "localhost", "127.0.0.1"]);
  if (exactHosts.has(hostname)) return true;
  return (
    hostname === "noiceresume.pages.dev" ||
    hostname.endsWith(".noiceresume.pages.dev") ||
    hostname.endsWith(".noiceresume.com")
  );
}

function corsHeaders(origin: string): Record<string, string> {
  const allowed = isAllowedOrigin(origin);
  return {
    "Access-Control-Allow-Origin": allowed ? origin : "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
}

function getEdgeCache(): Cache | null {
  try {
    const store = (caches as unknown as { default?: Cache }).default;
    return store ?? null;
  } catch {
    return null;
  }
}

function parseTemplateIndex(raw: string | null): Record<string, number> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    const index: Record<string, number> = {};
    for (const [slug, value] of Object.entries(parsed)) {
      index[slug] = parseCount(String(value));
    }
    return index;
  } catch {
    return null;
  }
}

async function listAllKeys(
  kv: KVNamespace,
  prefix: string
): Promise<Array<{ name: string }>> {
  const keys: Array<{ name: string }> = [];
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix, cursor });
    for (const key of page.keys) keys.push({ name: key.name });
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return keys;
}

/**
 * Rebuilds the template-count index from legacy `template:*` keys.
 * All per-key reads are issued in parallel (no sequential N+1 loop).
 */
async function rebuildTemplateIndex(
  env: Env
): Promise<Record<string, number>> {
  const keys = await listAllKeys(env.DOWNLOAD_COUNTER_KV, TEMPLATE_PREFIX);
  const values = await Promise.all(
    keys.map((key) => env.DOWNLOAD_COUNTER_KV.get(key.name))
  );

  const index: Record<string, number> = {};
  keys.forEach((key, i) => {
    const slug = key.name.slice(TEMPLATE_PREFIX.length);
    index[slug] = parseCount(values[i]);
  });

  if (keys.length > 0) {
    await env.DOWNLOAD_COUNTER_KV.put(TEMPLATE_INDEX_KEY, JSON.stringify(index));
  }
  return index;
}

async function resolveTemplateIndex(
  env: Env,
  rawIndex: string | null
): Promise<{ index: Record<string, number>; fromIndex: boolean }> {
  const parsed = parseTemplateIndex(rawIndex);
  if (parsed) return { index: parsed, fromIndex: true };
  return { index: await rebuildTemplateIndex(env), fromIndex: false };
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx?: ExecutionContextLike
  ): Promise<Response> {
    const url = new URL(request.url);
    const cors = corsHeaders(request.headers.get("Origin") || "");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method === "POST" && url.pathname === "/increment") {
      return handleIncrement(request, env, cors);
    }

    if (request.method === "GET" && url.pathname === "/stats") {
      return handleStats(env, cors, ctx);
    }

    if (request.method === "POST" && url.pathname === "/view") {
      return handleView(request, env, cors);
    }

    if (request.method === "POST" && url.pathname === "/event") {
      return handleEvent(request, env, cors);
    }

    if (request.method === "GET" && url.pathname === "/traffic") {
      return handleTraffic(env, cors, ctx);
    }

    return new Response("Not found", { status: 404 });
  },
};

async function handleIncrement(
  request: Request,
  env: Env,
  cors: Record<string, string>
): Promise<Response> {
  try {
    const body = (await request.json()) as IncrementPayload;
    const now = new Date();
    const todayKey = `daily:${getDateKey(now)}`;
    const weekKey = `weekly:${getWeekKey(now)}`;
    const monthKey = `monthly:${getMonthKey(now)}`;
    const template = body.template?.trim() || "";
    const templateKey = template ? `${TEMPLATE_PREFIX}${template}` : null;

    // Single parallel read batch for everything an increment touches.
    const [totalRaw, todayRaw, weekRaw, monthRaw, indexRaw, templateRaw] =
      await Promise.all([
        env.DOWNLOAD_COUNTER_KV.get("total"),
        env.DOWNLOAD_COUNTER_KV.get(todayKey),
        env.DOWNLOAD_COUNTER_KV.get(weekKey),
        env.DOWNLOAD_COUNTER_KV.get(monthKey),
        env.DOWNLOAD_COUNTER_KV.get(TEMPLATE_INDEX_KEY),
        templateKey
          ? env.DOWNLOAD_COUNTER_KV.get(templateKey)
          : Promise.resolve(null),
      ]);

    const newTotal = parseCount(totalRaw) + 1;
    const today = parseCount(todayRaw) + 1;
    const thisWeek = parseCount(weekRaw) + 1;
    const thisMonth = parseCount(monthRaw) + 1;

    const { index: templates, fromIndex } = await resolveTemplateIndex(
      env,
      indexRaw
    );

    if (template) {
      const existing = Math.max(
        templates[template] ?? 0,
        parseCount(templateRaw)
      );
      templates[template] = existing + 1;
    }

    const writes: Promise<void>[] = [
      env.DOWNLOAD_COUNTER_KV.put("total", String(newTotal)),
      env.DOWNLOAD_COUNTER_KV.put("last_download_at", now.toISOString()),
      env.DOWNLOAD_COUNTER_KV.put(todayKey, String(today), {
        expirationTtl: DAILY_TTL_SECONDS,
      }),
      env.DOWNLOAD_COUNTER_KV.put(weekKey, String(thisWeek), {
        expirationTtl: DAILY_TTL_SECONDS,
      }),
      env.DOWNLOAD_COUNTER_KV.put(monthKey, String(thisMonth), {
        expirationTtl: DAILY_TTL_SECONDS,
      }),
    ];

    if (templateKey) {
      writes.push(
        env.DOWNLOAD_COUNTER_KV.put(templateKey, String(templates[template]))
      );
    }

    if (!fromIndex || template) {
      writes.push(
        env.DOWNLOAD_COUNTER_KV.put(
          TEMPLATE_INDEX_KEY,
          JSON.stringify(templates)
        )
      );
    }

    await Promise.all(writes);

    // Drop the cached /stats snapshot so the next read reflects this increment.
    const cache = getEdgeCache();
    if (cache) {
      try {
        await cache.delete(new Request(STATS_EDGE_CACHE_KEY, { method: "GET" }));
      } catch {
        // Ignore cache invalidation failures.
      }
    }

    return new Response(
      JSON.stringify({
        total: newTotal,
        today,
        thisWeek,
        thisMonth,
        templates,
      } satisfies StatsResponse),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...cors },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: `Internal error: ${error instanceof Error ? error.message : "Unknown"}`,
      }),
      { status: 500, headers: { "Content-Type": "application/json", ...cors } }
    );
  }
}

async function computeStats(env: Env): Promise<Omit<StatsResponse, "total">> {
  const now = new Date();
  const todayKey = `daily:${getDateKey(now)}`;
  const weekKey = `weekly:${getWeekKey(now)}`;
  const monthKey = `monthly:${getMonthKey(now)}`;

  const [todayRaw, weekRaw, monthRaw, indexRaw] = await Promise.all([
    env.DOWNLOAD_COUNTER_KV.get(todayKey),
    env.DOWNLOAD_COUNTER_KV.get(weekKey),
    env.DOWNLOAD_COUNTER_KV.get(monthKey),
    env.DOWNLOAD_COUNTER_KV.get(TEMPLATE_INDEX_KEY),
  ]);

  const { index: templates } = await resolveTemplateIndex(env, indexRaw);

  return {
    today: parseCount(todayRaw),
    thisWeek: parseCount(weekRaw),
    thisMonth: parseCount(monthRaw),
    templates,
  };
}

async function handleStats(
  env: Env,
  cors: Record<string, string>,
  ctx?: ExecutionContextLike
): Promise<Response> {
  try {
    const responseHeaders = {
      "Content-Type": "application/json",
      "Cache-Control": `public, max-age=${STATS_MAX_AGE_SECONDS}, s-maxage=${STATS_MAX_AGE_SECONDS}`,
      ...cors,
    };
    const cache = getEdgeCache();
    const cacheKey = new Request(STATS_EDGE_CACHE_KEY, { method: "GET" });

    if (cache) {
      try {
        const cached = await cache.match(cacheKey);
        if (cached) {
          return new Response(await cached.text(), {
            status: 200,
            headers: responseHeaders,
          });
        }
      } catch {
        // Fall through to recompute if the edge cache is unavailable.
      }
    }

    const [totalRaw, stats] = await Promise.all([
      env.DOWNLOAD_COUNTER_KV.get("total"),
      computeStats(env),
    ]);
    const response: StatsResponse = {
      total: parseCount(totalRaw),
      ...stats,
    };
    const serialized = JSON.stringify(response);

    if (cache) {
      try {
        const put = cache.put(
          cacheKey,
          new Response(serialized, {
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": `public, max-age=${STATS_MAX_AGE_SECONDS}`,
            },
          })
        );
        if (ctx) ctx.waitUntil(put);
        else await put;
      } catch {
        // Cache write failures should never break the response.
      }
    }

    return new Response(serialized, { status: 200, headers: responseHeaders });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: `Internal error: ${error instanceof Error ? error.message : "Unknown"}`,
      }),
      { status: 500, headers: { "Content-Type": "application/json", ...cors } }
    );
  }
}

function normalizePath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let path = raw.trim().split(/[?#]/)[0] || "/";
  if (!path.startsWith("/")) path = `/${path}`;
  if (!/^[A-Za-z0-9/_\-.~%]*$/.test(path)) return "/";
  return path.slice(0, 180);
}

function normalizeReferrer(raw: unknown): string {
  if (typeof raw !== "string") return "direct";
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split(/[/?#]/)[0]
    .split(":")[0]
    .replace(/^www\./, "");
  if (!cleaned) return "direct";
  if (!/^[a-z0-9.-]+$/.test(cleaned)) return "other";
  return cleaned.slice(0, 80);
}

function normalizeSource(raw: unknown, fallback = "direct"): string {
  if (typeof raw !== "string") return fallback;
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split(/[/?#]/)[0]
    .replace(/^www\./, "")
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return cleaned || fallback;
}

// Keep in sync with EVENT_PROPS_WHITELIST in src/app/lib/analytics.ts.
// Server-side filtering guarantees unapproved fields (file names, resume text,
// etc.) are never stored even if an old or buggy client sends them.
const EVENT_PROPS_WHITELIST: Record<string, readonly string[]> = {
  landing_cta_clicked: ["ctaLabel", "ctaLocation"],
  template_viewed: ["templateSlug"],
  template_selected: ["template"],
  builder_session_started: ["resumed", "fromTemplate", "sessionAgeDays"],
  pdf_generation_started: ["template", "sectionCount"],
  resume_downloaded: ["template", "fileType"],
  ai_enhancement_used: ["sectionType", "fieldCount"],
  ai_enhance_requested: ["sectionType", "isRegenerate"],
  ai_enhance_success: ["sectionType", "isRegenerate", "responseTimeMs"],
  ai_enhance_error: ["sectionType", "isRegenerate", "errorMessage"],
  ai_enhance_accepted: ["sectionType"],
  ai_token_usage: [
    "sectionType",
    "promptTokens",
    "completionTokens",
    "totalTokens",
    "model",
    "cost",
  ],
  form_field_edited: ["sectionType", "fieldName", "action"],
  import_event: ["event"],
  content_page_viewed: ["pageType", "slug"],
  campaign_attribution: [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
  ],
  template_browsed: ["templateCount"],
  quick_start_selected: ["role"],
  first_run_prefill: [],
  onboarding_hint_dismissed: [],
  section_auto_shown: ["section"],
  first_section_added: ["sectionType"],
  share_attributed_visit: ["shareId"],
  share_event: ["event"],
};

function sanitizeProps(
  raw: unknown,
  allowedKeys: readonly string[]
): string | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const source = raw as Record<string, unknown>;
  const cleaned: Record<string, string | number | boolean> = {};
  for (const key of allowedKeys) {
    const value = source[key];
    if (typeof value === "string") {
      cleaned[key] = value.slice(0, 120);
    } else if (typeof value === "number" && Number.isFinite(value)) {
      cleaned[key] = value;
    } else if (typeof value === "boolean") {
      cleaned[key] = value;
    }
  }
  return Object.keys(cleaned).length > 0 ? JSON.stringify(cleaned) : null;
}

async function invalidateTrafficCache(): Promise<void> {
  const cache = getEdgeCache();
  if (!cache) return;
  try {
    await cache.delete(new Request(TRAFFIC_EDGE_CACHE_KEY, { method: "GET" }));
  } catch {
    // Ignore cache invalidation failures.
  }
}

async function handleView(
  request: Request,
  env: Env,
  cors: Record<string, string>
): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as ViewPayload;
    const path = normalizePath(body.path);
    if (!path) {
      return new Response(JSON.stringify({ error: "Missing path" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...cors },
      });
    }

    const now = new Date();
    const referrer = normalizeReferrer(body.referrer);
    const source = normalizeSource(body.source, referrer !== "internal" ? referrer : "direct");
    const cf = (request as Request & { cf?: { country?: string } }).cf;
    const country = (cf?.country || "XX").toUpperCase().slice(0, 2);

    await env.TRAFFIC_DB.prepare(
      "INSERT INTO pageviews (created_at, day, path, referrer, country, source) VALUES (?, ?, ?, ?, ?, ?)"
    )
      .bind(now.toISOString(), getDateKey(now), path, referrer, country, source)
      .run();

    await invalidateTrafficCache();

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...cors },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: `Internal error: ${error instanceof Error ? error.message : "Unknown"}`,
      }),
      { status: 500, headers: { "Content-Type": "application/json", ...cors } }
    );
  }
}

async function handleEvent(
  request: Request,
  env: Env,
  cors: Record<string, string>
): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as EventPayload;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const allowedProps = Object.prototype.hasOwnProperty.call(
      EVENT_PROPS_WHITELIST,
      name
    )
      ? EVENT_PROPS_WHITELIST[name]
      : null;
    if (!allowedProps) {
      return new Response(JSON.stringify({ error: "Invalid event name" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...cors },
      });
    }

    const now = new Date();
    const path = normalizePath(body.path) || "/";
    const source = normalizeSource(body.source, "direct");
    const props = sanitizeProps(body.props, allowedProps);

    await env.TRAFFIC_DB.prepare(
      "INSERT INTO events (created_at, day, name, path, source, props) VALUES (?, ?, ?, ?, ?, ?)"
    )
      .bind(now.toISOString(), getDateKey(now), name, path, source, props)
      .run();

    await invalidateTrafficCache();

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...cors },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: `Internal error: ${error instanceof Error ? error.message : "Unknown"}`,
      }),
      { status: 500, headers: { "Content-Type": "application/json", ...cors } }
    );
  }
}

type TrafficRow = {
  total?: number;
  views?: number;
  count?: number;
  downloads?: number;
  path?: string;
  referrer?: string;
  country?: string;
  source?: string;
  name?: string;
  day?: string;
};

async function computeTraffic(env: Env): Promise<TrafficStats> {
  const now = new Date();
  const todayKey = getDateKey(now);
  const weekKey = getWeekKey(now);
  const monthKey = getMonthKey(now);
  const since30 = getDateKey(new Date(now.getTime() - 29 * 86400000));
  const since14 = getDateKey(new Date(now.getTime() - 13 * 86400000));
  const monthStart = `${monthKey}-01`;
  const db = env.TRAFFIC_DB;

  const results = await db.batch<TrafficRow>([
    db.prepare("SELECT COUNT(*) AS total FROM pageviews"),
    db.prepare("SELECT COUNT(*) AS views FROM pageviews WHERE day = ?").bind(todayKey),
    db.prepare("SELECT COUNT(*) AS views FROM pageviews WHERE day >= ?").bind(weekKey),
    db.prepare("SELECT COUNT(*) AS views FROM pageviews WHERE day >= ?").bind(monthStart),
    db
      .prepare(
        "SELECT path, COUNT(*) AS views FROM pageviews WHERE day >= ? GROUP BY path ORDER BY views DESC LIMIT 15"
      )
      .bind(since30),
    db
      .prepare(
        "SELECT referrer, COUNT(*) AS views FROM pageviews WHERE day >= ? GROUP BY referrer ORDER BY views DESC LIMIT 15"
      )
      .bind(since30),
    db
      .prepare(
        "SELECT country, COUNT(*) AS views FROM pageviews WHERE day >= ? GROUP BY country ORDER BY views DESC LIMIT 10"
      )
      .bind(since30),
    db
      .prepare(
        "SELECT day, COUNT(*) AS views FROM pageviews WHERE day >= ? GROUP BY day ORDER BY day ASC"
      )
      .bind(since14),
    db
      .prepare(
        "SELECT source, COUNT(*) AS views FROM pageviews WHERE day >= ? GROUP BY source ORDER BY views DESC LIMIT 20"
      )
      .bind(since30),
    db
      .prepare(
        "SELECT name, COUNT(*) AS count FROM events WHERE day >= ? GROUP BY name ORDER BY count DESC LIMIT 25"
      )
      .bind(since30),
    db
      .prepare(
        "SELECT source, COUNT(*) AS downloads FROM events WHERE day >= ? AND name = 'resume_downloaded' GROUP BY source ORDER BY downloads DESC LIMIT 20"
      )
      .bind(since30),
  ]);

  const rows = (index: number): TrafficRow[] => results[index]?.results ?? [];

  return {
    total: Number(rows(0)[0]?.total ?? 0),
    today: Number(rows(1)[0]?.views ?? 0),
    thisWeek: Number(rows(2)[0]?.views ?? 0),
    thisMonth: Number(rows(3)[0]?.views ?? 0),
    topPaths: rows(4).map((row) => ({
      path: row.path ?? "/",
      views: Number(row.views ?? 0),
    })),
    topReferrers: rows(5).map((row) => ({
      referrer: row.referrer ?? "direct",
      views: Number(row.views ?? 0),
    })),
    topCountries: rows(6).map((row) => ({
      country: row.country ?? "XX",
      views: Number(row.views ?? 0),
    })),
    topSources: rows(8).map((row) => ({
      source: row.source ?? "direct",
      views: Number(row.views ?? 0),
    })),
    events: rows(9).map((row) => ({
      name: row.name ?? "unknown",
      count: Number(row.count ?? 0),
    })),
    downloadsBySource: rows(10).map((row) => ({
      source: row.source ?? "direct",
      downloads: Number(row.downloads ?? 0),
    })),
    daily: rows(7).map((row) => ({
      day: row.day ?? "",
      views: Number(row.views ?? 0),
    })),
  };
}

async function handleTraffic(
  env: Env,
  cors: Record<string, string>,
  ctx?: ExecutionContextLike
): Promise<Response> {
  try {
    const responseHeaders = {
      "Content-Type": "application/json",
      "Cache-Control": `public, max-age=${TRAFFIC_CACHE_SECONDS}, s-maxage=${TRAFFIC_CACHE_SECONDS}`,
      ...cors,
    };
    const cache = getEdgeCache();
    const cacheKey = new Request(TRAFFIC_EDGE_CACHE_KEY, { method: "GET" });

    if (cache) {
      try {
        const cached = await cache.match(cacheKey);
        if (cached) {
          return new Response(await cached.text(), {
            status: 200,
            headers: responseHeaders,
          });
        }
      } catch {
        // Fall through to recompute if the edge cache is unavailable.
      }
    }

    const traffic = await computeTraffic(env);
    const serialized = JSON.stringify(traffic);

    if (cache) {
      try {
        const put = cache.put(
          cacheKey,
          new Response(serialized, {
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": `public, max-age=${TRAFFIC_CACHE_SECONDS}, s-maxage=${TRAFFIC_CACHE_SECONDS}`,
            },
          })
        );
        if (ctx) ctx.waitUntil(put);
        else await put;
      } catch {
        // Cache write failures should never break the response.
      }
    }

    return new Response(serialized, { status: 200, headers: responseHeaders });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: `Internal error: ${error instanceof Error ? error.message : "Unknown"}`,
      }),
      { status: 500, headers: { "Content-Type": "application/json", ...cors } }
    );
  }
}
