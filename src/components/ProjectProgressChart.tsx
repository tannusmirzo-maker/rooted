"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ProgressPoint {
  month: string;
  registered: number;
  stillAlive: number;
}

export function ProjectProgressChart({ data }: { data: ProgressPoint[] }) {
  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl bg-mint/50 text-sm text-muted">
        No tree records yet — progress will appear here once the first tree is registered.
      </div>
    );
  }

  return (
    <div className="h-72 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#d4c7a9" />
          <XAxis
            dataKey="month"
            tick={{ fill: "#516159", fontSize: 12 }}
            stroke="#d4c7a9"
            minTickGap={24}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#516159", fontSize: 12 }}
            stroke="#d4c7a9"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fbf7f0",
              borderColor: "#d4c7a9",
              borderRadius: "12px",
              color: "#22302a",
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: "13px", paddingTop: "8px" }}
          />
          <Area
            type="monotone"
            dataKey="registered"
            name="Trees registered"
            stroke="#b85c38"
            strokeWidth={2.5}
            fill="#e6dcc6"
            fillOpacity={0.75}
          />
          <Area
            type="monotone"
            dataKey="stillAlive"
            name="Still alive today"
            stroke="#1e4636"
            strokeWidth={2.5}
            fill="#2a9d8f"
            fillOpacity={0.35}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
