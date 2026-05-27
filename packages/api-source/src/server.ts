import helmet from "@fastify/helmet";
import sensible from "@fastify/sensible";
import Fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";

import { config } from "./config";
import { ticketsRoutes } from "./routes/v1/tickets";

const app = Fastify({
  logger: {
    level: "info",
    transport: { target: "pino-pretty" },
  },
}).withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

await app.register(helmet);
await app.register(sensible);

app.get("/health", async () => ({ ok: true, service: "api-source" }));
await app.register(ticketsRoutes, { prefix: "/v1/tickets" });

try {
  await app.listen({ port: config.PORT, host: config.HOST });
  app.log.info(`api-source listening on http://${config.HOST}:${config.PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
