import type { FastifyInstance } from "fastify";
import { z } from "zod";

import { verifyLogin } from "../../lib/auth";

const loginBody = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const loginResponse = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  user: z.object({
    id: z.string(),
    email: z.string(),
    name: z.string(),
    role: z.string(),
    tenant_id: z.string(),
  }),
});

export async function authRoutes(app: FastifyInstance) {
  app.post(
    "/login",
    { schema: { body: loginBody, response: { 200: loginResponse } } },
    async (req, reply) => {
      const { email, password } = req.body as z.infer<typeof loginBody>;
      const result = await verifyLogin(email, password);
      if (!result.ok) {
        // Single generic error — don't leak which of email/password is wrong.
        return reply.code(401).send({ error: "invalid credentials" });
      }

      const { user } = result;
      const accessToken = app.jwt.sign(
        {
          sub: user.id,
          tenant_id: user.tenantId,
          role: user.role,
        },
        { expiresIn: app.config.JWT_ACCESS_TTL_SECONDS },
      );

      // NOTE: this template returns a refresh token but does NOT persist it in
      // refresh_tokens (the table exists for you to wire up rotation). Adding
      // proper rotation is ~30 lines — see drizzle/0000_init.sql for the schema.
      const refreshToken = app.jwt.sign(
        { sub: user.id, kind: "refresh" },
        { expiresIn: app.config.JWT_REFRESH_TTL_SECONDS },
      );

      return {
        access_token: accessToken,
        refresh_token: refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          tenant_id: user.tenantId,
        },
      };
    },
  );
}
