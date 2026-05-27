import type { FastifyReply, FastifyRequest } from "fastify";

import { config } from "../config";

/**
 * Single-key auth — the BFF presents X-API-Key on every request.
 * Drop this in front of any route that should not be public.
 */
export async function requireApiKey(req: FastifyRequest, reply: FastifyReply) {
  const key = req.headers["x-api-key"];
  if (typeof key !== "string" || key !== config.SOURCE_API_KEY) {
    reply.code(401).send({ error: "invalid or missing X-API-Key" });
  }
}
