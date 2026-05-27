import Redis from "ioredis";

import { config } from "../config";

const redis = new Redis(config.REDIS_URL, { lazyConnect: false, maxRetriesPerRequest: 3 });

/** Build a deterministic cache key. */
export function cacheKey(namespace: string, ...parts: (string | number)[]): string {
  return `${namespace}:${parts.join(":")}`;
}

/**
 * Cache-aside helper. Calls `produce` only on miss. If Redis is unreachable,
 * silently falls through to `produce` — the cache should never be a hard
 * dependency.
 */
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  produce: () => Promise<T>,
): Promise<T> {
  try {
    const hit = await redis.get(key);
    if (hit) return JSON.parse(hit) as T;
  } catch {
    // Redis down — proceed without cache.
  }

  const fresh = await produce();

  try {
    await redis.setex(key, ttlSeconds, JSON.stringify(fresh));
  } catch {
    // Redis down — return value but don't cache.
  }

  return fresh;
}

export function closeRedis(): Promise<void> {
  return redis.quit().then(() => undefined);
}
