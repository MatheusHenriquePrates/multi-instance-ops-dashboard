"use client";

import { useEffect, useState } from "react";

import { ChartCard } from "@/components/dashboard/chart-card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { bff } from "@/lib/api";
import { formatMinutes } from "@/lib/format";

type Overview = {
  byStatus: { items: { status: string; count: number }[]; total: number };
  volume: { items: { date: string; opened: number; resolved: number }[] };
  resolution: { items: { date: string; avg_minutes: number }[]; overall_avg_minutes: number };
};

export default function OverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      bff("/v1/dashboards/tickets/by_status"),
      bff("/v1/dashboards/tickets/volume?days=7"),
      bff("/v1/dashboards/tickets/resolution_time?days=7"),
    ])
      .then(([byStatus, volume, resolution]) => setData({ byStatus, volume, resolution } as Overview))
      .catch((e) => setErr(String(e)));
  }, []);

  if (err) return <p className="text-red-600">Failed to load: {err}</p>;
  if (!data) return <p className="text-zinc-500">Loading...</p>;

  const open = data.byStatus.items.find((i) => i.status === "open")?.count ?? 0;
  const inProgress = data.byStatus.items.find((i) => i.status === "in_progress")?.count ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KpiCard label="Total tickets" value={data.byStatus.total} />
        <KpiCard label="Open" value={open} />
        <KpiCard label="In progress" value={inProgress} />
        <KpiCard label="Avg resolution" value={formatMinutes(data.resolution.overall_avg_minutes)} />
      </div>

      <ChartCard
        title="Volume (last 7 days)"
        kind="bar"
        data={data.volume.items}
        xKey="date"
        yKeys={["opened", "resolved"]}
      />

      <ChartCard
        title="Average resolution time (last 7 days)"
        kind="line"
        data={data.resolution.items}
        xKey="date"
        yKeys={["avg_minutes"]}
      />
    </div>
  );
}
