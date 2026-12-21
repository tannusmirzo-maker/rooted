"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface ProgressPoint {
  month: string;
  registered: number;
  stillAlive: number;
}

export function ProjectProgressChart({ data }: { data: ProgressPoint[] }) {
  if (!data.length) {
    return (
      <p className="flex h-64 items-center justify-center rounded-3xl bg-fill px-6 text-center text-muted">
        The chart starts with the first registered tree.
      </p>
    );
  }

  return (
    <figure className="min-w-0">
      <figcaption className="flex flex-wrap gap-x-6 gap-y-1 text-[15px]">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded bg-muted" aria-hidden="true" />
          Planted
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-5 rounded-sm bg-forest" aria-hidden="true" />
          Alive today, by planting date
        </span>
      </figcaption>
      <div className="mt-4 h-64 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 4, left: -28, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#e4e9dd" />
            <XAxis
              dataKey="month"
              tick={{ fill: "#55625a", fontSize: 13 }}
              tickLine={false}
              axisLine={{ stroke: "#d8dfd0" }}
              minTickGap={48}
            />
            <YAxis allowDecimals={false} tick={{ fill: "#55625a", fontSize: 13 }} tickLine={false} axisLine={false} />
            <Tooltip
              cursor={{ stroke: "#14211a", strokeWidth: 1 }}
              contentStyle={{
                border: "1px solid #d8dfd0",
                borderRadius: 14,
                color: "#14211a",
                fontSize: 14,
              }}
              itemStyle={{ color: "#14211a", padding: 0 }}
            />
            <Area
              type="stepAfter"
              dataKey="registered"
              name="Planted"
              stroke="#55625a"
              strokeWidth={2}
              fill="#e4e9dd"
              fillOpacity={1}
            />
            <Area
              type="stepAfter"
              dataKey="stillAlive"
              name="Alive today"
              stroke="#17452c"
              strokeWidth={0}
              fill="#17452c"
              fillOpacity={1}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
