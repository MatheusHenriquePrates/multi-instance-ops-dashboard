"use client";

import { useEffect, useState } from "react";

import { ChartCard } from "@/components/dashboard/chart-card";
import { bff } from "@/lib/api";

type Volume = { items: { date: string; opened: number; resolved: number }[] };
type Resolution = { items: { date: string; avg_minutes: number }[]; overall_avg_minutes: number };

export default function MetricsPage() {
  const [days, setDays] = useState(30);
  const [volume, setVolume] = useState<Volume | null>(null);
  const [resolution, setResolution] = useState<Resolution | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      bff<Volume>(`/v1/dashboards/tickets/volume?days=${days}`),
      bff<Resolution>(`/v1/dashboards/tickets/resolution_time?days=${days}`),
    ])
      .then(([v, r]) => {
        setVolume(v);
        setResolution(r);
      })
      .catch((e) => setErr(String(e)));
  }, [days]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Metrics</h1>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="border border-zinc-300 rounded px-2 py-1"
        >
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
        </select>
      </div>

      {err && <p className="text-red-600">Failed to load: {err}</p>}

      {volume && (
        <ChartCard
          title="Volume"
          kind="bar"
          data={volume.items}
          xKey="date"
          yKeys={["opened", "resolved"]}
        />
      )}

      {resolution && (
        <ChartCard
          title="Average resolution time (minutes)"
          kind="line"
          data={resolution.items}
          xKey="date"
          yKeys={["avg_minutes"]}
        />
      )}
    </div>
  );
}
