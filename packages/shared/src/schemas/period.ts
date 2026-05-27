import { z } from "zod";

/** Time window for any dashboard query. Days look back from "now". */
export const periodSchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(7),
});

export type Period = z.infer<typeof periodSchema>;
