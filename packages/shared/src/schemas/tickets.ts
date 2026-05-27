import { z } from "zod";

export const ticketStatus = z.enum(["open", "in_progress", "resolved", "closed"]);
export type TicketStatus = z.infer<typeof ticketStatus>;

export const ticketPriority = z.enum(["low", "normal", "high", "urgent"]);
export type TicketPriority = z.infer<typeof ticketPriority>;

// --- /v1/tickets/by_status ---
export const ticketsByStatusItem = z.object({
  status: ticketStatus,
  count: z.number().int().nonnegative(),
});
export const ticketsByStatusResponse = z.object({
  items: z.array(ticketsByStatusItem),
  total: z.number().int().nonnegative(),
});
export type TicketsByStatusResponse = z.infer<typeof ticketsByStatusResponse>;

// --- /v1/tickets/by_priority ---
export const ticketsByPriorityItem = z.object({
  priority: ticketPriority,
  count: z.number().int().nonnegative(),
});
export const ticketsByPriorityResponse = z.object({
  items: z.array(ticketsByPriorityItem),
  total: z.number().int().nonnegative(),
});
export type TicketsByPriorityResponse = z.infer<typeof ticketsByPriorityResponse>;

// --- /v1/tickets/volume ---
export const ticketsVolumeItem = z.object({
  date: z.string(), // YYYY-MM-DD
  opened: z.number().int().nonnegative(),
  resolved: z.number().int().nonnegative(),
});
export const ticketsVolumeResponse = z.object({
  items: z.array(ticketsVolumeItem),
});
export type TicketsVolumeResponse = z.infer<typeof ticketsVolumeResponse>;

// --- /v1/tickets/resolution_time ---
export const ticketsResolutionTimeItem = z.object({
  date: z.string(),
  avg_minutes: z.number().nonnegative(),
});
export const ticketsResolutionTimeResponse = z.object({
  items: z.array(ticketsResolutionTimeItem),
  overall_avg_minutes: z.number().nonnegative(),
});
export type TicketsResolutionTimeResponse = z.infer<typeof ticketsResolutionTimeResponse>;
