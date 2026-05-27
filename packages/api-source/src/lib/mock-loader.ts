import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { config } from "../config";

/**
 * Load a mock JSON file from MOCKS_DIR. Replace this with your real data
 * adapter (Postgres, BigQuery, REST upstream, ...) — the route handlers
 * only know about the shape from @dashboard/shared, so swapping the data
 * source is a one-file change.
 */
export async function loadMock<T>(filename: string): Promise<T> {
  const path = resolve(config.MOCKS_DIR, filename);
  const raw = await readFile(path, "utf-8");
  return JSON.parse(raw) as T;
}
