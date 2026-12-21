"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface GrowthPoint {
  date: string;
  heightM: number | null;
  trunkCircumferenceCm: number | null;
  crownHeightM: number | null;
  crownWidthM: number | null;
}

export function TreeGrowthCharts({ data }: { data: GrowthPoint[] }) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-muted">
        No measurement history recorded yet.
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Height */}
      <div className="rounded-xl border border-line bg-ground p-4">
        <h3 className="text-base font-semibold text-forest mb-3">Height (m)</h3>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="#e4e9dd" />
              <XAxis dataKey="date" tick={{ fill: "#55625a", fontSize: 11 }} />
              <YAxis tick={{ fill: "#55625a", fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e4e9dd",
                  borderRadius: "10px",
                }}
              />
              <Line
                type="monotone"
                dataKey="heightM"
                name="Height (m)"
                stroke="#17452c"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#17452c" }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Trunk circumference */}
      <div className="rounded-xl border border-line bg-ground p-4">
        <h3 className="text-base font-semibold text-forest mb-3">
          Trunk circumference (cm)
        </h3>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="#e4e9dd" />
              <XAxis dataKey="date" tick={{ fill: "#55625a", fontSize: 11 }} />
              <YAxis tick={{ fill: "#55625a", fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e4e9dd",
                  borderRadius: "10px",
                }}
              />
              <Line
                type="monotone"
                dataKey="trunkCircumferenceCm"
                name="Trunk girth (cm)"
                stroke="#17452c"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#17452c" }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Crown */}
      <div className="rounded-xl border border-line bg-ground p-4">
        <h3 className="text-base font-semibold text-forest mb-3">
          Crown height & width (m)
        </h3>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="#e4e9dd" />
              <XAxis dataKey="date" tick={{ fill: "#55625a", fontSize: 11 }} />
              <YAxis tick={{ fill: "#55625a", fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e4e9dd",
                  borderRadius: "10px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Line
                type="monotone"
                dataKey="crownHeightM"
                name="Crown height (m)"
                stroke="#7dac4c"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#7dac4c" }}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="crownWidthM"
                name="Crown width (m)"
                stroke="#17452c"
                strokeDasharray="4 3"
                strokeWidth={2}
                dot={{ r: 3.5, fill: "#17452c" }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
