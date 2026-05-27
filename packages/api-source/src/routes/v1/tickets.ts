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

import { loadMock } from "../../lib/mock-loader";
import { lastNDates } from "../../lib/period";
import { requireApiKey } from "../../middleware/auth";

export async function ticketsRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireApiKey);

  app.get(
    "/by_status",
    { schema: { response: { 200: ticketsByStatusResponse } } },
    async () => {
      return loadMock<TicketsByStatusResponse>("tickets_by_status.json");
    },
  );

  app.get(
    "/by_priority",
    { schema: { response: { 200: ticketsByPriorityResponse } } },
    async () => {
      return loadMock<TicketsByPriorityResponse>("tickets_by_priority.json");
    },
  );

  app.get(
    "/volume",
    { schema: { querystring: periodSchema, response: { 200: ticketsVolumeResponse } } },
    async (req) => {
      const { days } = req.query as { days: number };
      // Mocks ship the longest window we serve (30 days). Slice to requested length.
      const raw = await loadMock<TicketsVolumeResponse>("tickets_volume.json");
      const dates = new Set(lastNDates(days));
      return { items: raw.items.filter((it) => dates.has(it.date)) };
    },
  );

  app.get(
    "/resolution_time",
    {
      schema: { querystring: periodSchema, response: { 200: ticketsResolutionTimeResponse } },
    },
    async (req) => {
      const { days } = req.query as { days: number };
      const raw = await loadMock<TicketsResolutionTimeResponse>("tickets_resolution_time.json");
      const dates = new Set(lastNDates(days));
      const items = raw.items.filter((it) => dates.has(it.date));
      const overall_avg_minutes =
        items.length === 0
          ? 0
          : items.reduce((sum, it) => sum + it.avg_minutes, 0) / items.length;
      return { items, overall_avg_minutes };
    },
  );
}
