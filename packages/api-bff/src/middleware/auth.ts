import type { FastifyReply, FastifyRequest } from "fastify";

import type { JwtAccessPayload } from "@dashboard/shared";

declare module "fastify" {
  interface FastifyRequest {
    user?: JwtAccessPayload;
  }
}

/**
 * Verify the access token on the Authorization header. Attaches the decoded
 * payload to `req.user`.
 */
export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  try {
    const payload = (await req.jwtVerify()) as JwtAccessPayload;
    req.user = payload;
  } catch {
    reply.code(401).send({ error: "unauthorized" });
  }
}
