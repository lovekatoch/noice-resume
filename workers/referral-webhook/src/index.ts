interface Env {
  REFERRAL_KV: KVNamespace;
  DISCORD_BOT_WEBHOOK_SECRET: string;
  DISCORD_BOT_WEBHOOK_URL: string;
  REWARD_DAYS: string;
}

interface ReferralRecord {
  referrerDiscordId: string;
  referrerTag: string;
  friendEmail: string;
  friendDiscordId: string | null;
  createdAt: string;
  completed: boolean;
  completedAt: string | null;
}

interface VerifyBody {
  token: string;
  friendDiscordId?: string;
}

interface LeaderboardEntry {
  discordId: string;
  tag: string;
  count: number;
}

type ExecutionContextLike = {
  waitUntil(promise: Promise<unknown>): void;
};

const LEADERBOARD_INDEX_KEY = "index:leaderboard";
const REFERRAL_PREFIX = "referral:";
const LEADERBOARD_CACHE_KEY = "https://referral-webhook.internal/leaderboard";
const LEADERBOARD_MAX_AGE_SECONDS = 30;

function getEdgeCache(): Cache | null {
  try {
    const store = (caches as unknown as { default?: Cache }).default;
    return store ?? null;
  } catch {
    return null;
  }
}

function parseLeaderboardIndex(raw: string | null): LeaderboardEntry[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const entries: LeaderboardEntry[] = [];
    for (const item of parsed) {
      if (
        !item ||
        typeof item.discordId !== "string" ||
        typeof item.tag !== "string" ||
        typeof item.count !== "number"
      ) {
        return null;
      }
      entries.push({
        discordId: item.discordId,
        tag: item.tag,
        count: item.count,
      });
    }
    return entries;
  } catch {
    return null;
  }
}

function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return entries.sort((a, b) => b.count - a.count || a.discordId.localeCompare(b.discordId));
}

async function listAllKeys(kv: KVNamespace, prefix: string): Promise<string[]> {
  const names: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix, cursor });
    for (const key of page.keys) names.push(key.name);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return names;
}

/**
 * Rebuilds the leaderboard index from legacy `referral:*` records.
 * Reads are issued with Promise.all instead of a sequential N+1 loop.
 */
async function rebuildLeaderboardIndex(env: Env): Promise<LeaderboardEntry[]> {
  const names = await listAllKeys(env.REFERRAL_KV, REFERRAL_PREFIX);
  const raws = await Promise.all(
    names.map((name) => env.REFERRAL_KV.get(name))
  );

  const referrerCounts = new Map<string, { tag: string; count: number }>();
  for (const raw of raws) {
    if (!raw) continue;
    const record: ReferralRecord = JSON.parse(raw);
    if (!record.completed) continue;

    const existing = referrerCounts.get(record.referrerDiscordId) || {
      tag: record.referrerTag,
      count: 0,
    };
    existing.count += 1;
    referrerCounts.set(record.referrerDiscordId, existing);
  }

  return sortLeaderboard(
    [...referrerCounts.entries()].map(([discordId, entry]) => ({
      discordId,
      ...entry,
    }))
  );
}

async function resolveLeaderboardIndex(
  env: Env,
  rawIndex: string | null
): Promise<{ entries: LeaderboardEntry[]; fromIndex: boolean }> {
  const parsed = parseLeaderboardIndex(rawIndex);
  if (parsed) return { entries: parsed, fromIndex: true };
  return { entries: await rebuildLeaderboardIndex(env), fromIndex: false };
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx?: ExecutionContextLike
  ): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/leaderboard") {
      return handleLeaderboard(env, ctx);
    }

    if (request.method === "POST" && url.pathname === "/verify") {
      return handleVerify(request, env);
    }

    return new Response("Not found", { status: 404 });
  },
};

async function handleLeaderboard(
  env: Env,
  ctx?: ExecutionContextLike
): Promise<Response> {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": `public, max-age=${LEADERBOARD_MAX_AGE_SECONDS}, s-maxage=${LEADERBOARD_MAX_AGE_SECONDS}`,
  };
  const cache = getEdgeCache();
  const cacheKey = new Request(LEADERBOARD_CACHE_KEY, { method: "GET" });

  if (cache) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached) {
        return new Response(await cached.text(), { headers });
      }
    } catch {
      // Fall back to KV if edge cache is unavailable.
    }
  }

  const indexRaw = await env.REFERRAL_KV.get(LEADERBOARD_INDEX_KEY);
  const { entries, fromIndex } = await resolveLeaderboardIndex(env, indexRaw);

  if (!fromIndex) {
    try {
      await env.REFERRAL_KV.put(
        LEADERBOARD_INDEX_KEY,
        JSON.stringify(entries)
      );
    } catch {
      // Index write failure should not block the leaderboard response.
    }
  }

  const top10 = entries.slice(0, 10);
  const body = JSON.stringify(top10);

  if (cache) {
    try {
      const put = cache.put(
        cacheKey,
        new Response(body, {
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": `public, max-age=${LEADERBOARD_MAX_AGE_SECONDS}`,
          },
        })
      );
      if (ctx) ctx.waitUntil(put);
      else await put;
    } catch {
      // Ignore cache write failures.
    }
  }

  return new Response(body, { headers });
}

async function handleVerify(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let body: VerifyBody;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  if (!body.token || typeof body.token !== "string") {
    return new Response("Missing token", { status: 400 });
  }

  const key = `${REFERRAL_PREFIX}${body.token}`;
  const [raw, indexRaw] = await Promise.all([
    env.REFERRAL_KV.get(key),
    env.REFERRAL_KV.get(LEADERBOARD_INDEX_KEY),
  ]);

  if (!raw) {
    return new Response(JSON.stringify({ ok: false, error: "Invalid token" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const record: ReferralRecord = JSON.parse(raw);

  if (record.completed) {
    return new Response(JSON.stringify({ ok: false, error: "Already completed" }), {
      status: 409,
      headers: { "Content-Type": "application/json" },
    });
  }

  record.completed = true;
  record.completedAt = new Date().toISOString();
  record.friendDiscordId = body.friendDiscordId || null;

  const { entries } = await resolveLeaderboardIndex(env, indexRaw);
  const existing = entries.find(
    (entry) => entry.discordId === record.referrerDiscordId
  );
  if (existing) {
    existing.count += 1;
    if (record.referrerTag) existing.tag = record.referrerTag;
  } else {
    entries.push({
      discordId: record.referrerDiscordId,
      tag: record.referrerTag,
      count: 1,
    });
  }
  const sorted = sortLeaderboard(entries);

  const writes: Promise<void>[] = [
    env.REFERRAL_KV.put(key, JSON.stringify(record)),
    env.REFERRAL_KV.put(LEADERBOARD_INDEX_KEY, JSON.stringify(sorted)),
  ];
  await Promise.all(writes);

  const cache = getEdgeCache();
  if (cache) {
    try {
      await cache.delete(
        new Request(LEADERBOARD_CACHE_KEY, { method: "GET" })
      );
    } catch {
      // Ignore cache invalidation failures.
    }
  }

  const rewardDays = parseInt(env.REWARD_DAYS, 10) || 7;

  const botPayload = {
    token: body.token,
    friendDiscordId: record.friendDiscordId,
    rewardDays,
  };

  const botResp = await fetch(env.DISCORD_BOT_WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.DISCORD_BOT_WEBHOOK_SECRET}`,
    },
    body: JSON.stringify(botPayload),
  });

  if (!botResp.ok) {
    console.error("Failed to notify Discord bot:", await botResp.text());
  }

  return new Response(JSON.stringify({ ok: true, record }), {
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
  });
}
