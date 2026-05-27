import { request } from "undici";

import { config } from "../config";

export class SourceApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "SourceApiError";
  }
}

/**
 * GET against api-source. Adds X-API-Key, applies timeout, throws on non-2xx.
 * Use sparingly — wrap in cache.ts whenever possible.
 */
export async function sourceGet<T>(path: string, query?: Record<string, string | number>): Promise<T> {
  const url = new URL(path, config.SOURCE_API_URL);
  if (query) {
    for (const [k, v] of Object.entries(query)) url.searchParams.set(k, String(v));
  }

  const res = await request(url.toString(), {
    method: "GET",
    headers: { "x-api-key": config.SOURCE_API_KEY },
    headersTimeout: config.SOURCE_API_TIMEOUT_MS,
    bodyTimeout: config.SOURCE_API_TIMEOUT_MS,
  });

  if (res.statusCode >= 400) {
    const body = await res.body.text().catch(() => "");
    throw new SourceApiError(
      res.statusCode,
      `source ${url.pathname} returned ${res.statusCode}: ${body.slice(0, 200)}`,
    );
  }

  return (await res.body.json()) as T;
}
