import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import sensible from "@fastify/sensible";
import Fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";

import { config, corsOrigins } from "./config";
import { authRoutes } from "./routes/v1/auth";
import { dashboardsRoutes } from "./routes/v1/dashboards";

// Expose typed config to handlers via app.config.
declare module "fastify" {
  interface FastifyInstance {
    config: typeof config;
  }
}

const app = Fastify({
  logger: { level: "info", transport: { target: "pino-pretty" } },
}).withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.decorate("config", config);

await app.register(helmet);
await app.register(sensible);
await app.register(cookie);
await app.register(cors, { origin: corsOrigins, credentials: true });
await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });
await app.register(jwt, { secret: config.JWT_ACCESS_SECRET });

app.get("/health", async () => ({ ok: true, service: "api-bff" }));
await app.register(authRoutes, { prefix: "/v1/auth" });
await app.register(dashboardsRoutes, { prefix: "/v1/dashboards" });

try {
  await app.listen({ port: config.PORT, host: config.HOST });
  app.log.info(`api-bff listening on http://${config.HOST}:${config.PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
