/**
 * Generate an inclusive list of YYYY-MM-DD strings for the last `days` days,
 * ending today (UTC). Used by mock generators and as a helper if you wire
 * up a real DB query — the shape your DB returns must match this.
 */
export function lastNDates(days: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}
