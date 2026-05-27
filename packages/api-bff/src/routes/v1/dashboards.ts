import type { FastifyInstance } from "fastify";

import {
  periodSchema,
  ticketsByPriorityResponse,
  ticketsByStatusResponse,
  ticketsResolutionTimeResponse,
  ticketsVolumeResponse,
  type TicketsByPriorityResponse,
  type TicketsByStatusResponse,
  type TicketsResolutionTimeResponse,
  type TicketsVolumeResponse,
} from "@dashboard/shared";

import { cacheKey, cached } from "../../lib/cache";
import { sourceGet } from "../../lib/source-client";
import { requireAuth } from "../../middleware/auth";

const CACHE_TTL_SHORT = 30; // seconds — dashboards refresh frequently

export async function dashboardsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireAuth);

  app.get(
    "/tickets/by_status",
    { schema: { response: { 200: ticketsByStatusResponse } } },
    async () => {
      return cached(cacheKey("source", "tickets", "by_status"), CACHE_TTL_SHORT, () =>
        sourceGet<TicketsByStatusResponse>("/v1/tickets/by_status"),
      );
    },
  );

  app.get(
    "/tickets/by_priority",
    { schema: { response: { 200: ticketsByPriorityResponse } } },
    async () => {
      return cached(cacheKey("source", "tickets", "by_priority"), CACHE_TTL_SHORT, () =>
        sourceGet<TicketsByPriorityResponse>("/v1/tickets/by_priority"),
      );
    },
  );

  app.get(
    "/tickets/volume",
    { schema: { querystring: periodSchema, response: { 200: ticketsVolumeResponse } } },
    async (req) => {
      const { days } = req.query as { days: number };
      return cached(cacheKey("source", "tickets", "volume", days), CACHE_TTL_SHORT, () =>
        sourceGet<TicketsVolumeResponse>("/v1/tickets/volume", { days }),
      );
    },
  );

  app.get(
    "/tickets/resolution_time",
    {
      schema: { querystring: periodSchema, response: { 200: ticketsResolutionTimeResponse } },
    },
    async (req) => {
      const { days } = req.query as { days: number };
      return cached(cacheKey("source", "tickets", "resolution_time", days), CACHE_TTL_SHORT, () =>
        sourceGet<TicketsResolutionTimeResponse>("/v1/tickets/resolution_time", { days }),
      );
    },
  );
}
