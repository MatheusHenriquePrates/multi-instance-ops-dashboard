"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Props = {
  title: string;
  kind: "bar" | "line";
  data: Record<string, unknown>[];
  xKey: string;
  yKeys: string[];
};

const COLORS = ["#2563eb", "#16a34a", "#ca8a04", "#dc2626"];

export function ChartCard({ title, kind, data, xKey, yKeys }: Props) {
  return (
    <div className="bg-white border border-zinc-200 rounded-lg p-4 shadow-sm">
      <h3 className="text-sm font-medium mb-3">{title}</h3>
      <div style={{ width: "100%", height: 280 }}>
        <ResponsiveContainer>
          {kind === "bar" ? (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey={xKey} stroke="#71717a" />
              <YAxis stroke="#71717a" />
              <Tooltip />
              <Legend />
              {yKeys.map((k, i) => (
                <Bar key={k} dataKey={k} fill={COLORS[i % COLORS.length]} />
              ))}
            </BarChart>
          ) : (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey={xKey} stroke="#71717a" />
              <YAxis stroke="#71717a" />
              <Tooltip />
              <Legend />
              {yKeys.map((k, i) => (
                <Line
                  key={k}
                  type="monotone"
                  dataKey={k}
                  stroke={COLORS[i % COLORS.length]}
                  strokeWidth={2}
                  dot={false}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
