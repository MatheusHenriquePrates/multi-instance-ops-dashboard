"use client";

import { useEffect, useState } from "react";

import { ChartCard } from "@/components/dashboard/chart-card";
import { bff } from "@/lib/api";

type ByStatus = { items: { status: string; count: number }[]; total: number };
type ByPriority = { items: { priority: string; count: number }[]; total: number };

export default function TicketsPage() {
  const [byStatus, setByStatus] = useState<ByStatus | null>(null);
  const [byPriority, setByPriority] = useState<ByPriority | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      bff<ByStatus>("/v1/dashboards/tickets/by_status"),
      bff<ByPriority>("/v1/dashboards/tickets/by_priority"),
    ])
      .then(([s, p]) => {
        setByStatus(s);
        setByPriority(p);
      })
      .catch((e) => setErr(String(e)));
  }, []);

  if (err) return <p className="text-red-600">Failed to load: {err}</p>;
  if (!byStatus || !byPriority) return <p className="text-zinc-500">Loading...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Tickets</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard
          title="By status"
          kind="bar"
          data={byStatus.items.map((i) => ({ label: i.status, count: i.count }))}
          xKey="label"
          yKeys={["count"]}
        />
        <ChartCard
          title="By priority"
          kind="bar"
          data={byPriority.items.map((i) => ({ label: i.priority, count: i.count }))}
          xKey="label"
          yKeys={["count"]}
        />
      </div>
    </div>
  );
}
