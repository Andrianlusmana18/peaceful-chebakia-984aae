import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { formatRupiah } from "@/lib/format";

const periods = ["7 Hari", "30 Hari", "3 Bulan"] as const;

interface RevenuePoint {
  date: string;
  thisWeek: number;
  lastWeek: number;
}

interface RevenueChartProps {
  data: RevenuePoint[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  const [period, setPeriod] = useState<(typeof periods)[number]>("7 Hari");

  return (
    <Card className="overflow-hidden border border-border/50 p-5 md:p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] transition-all">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">Tren Pendapatan</h3>
          <p className="text-sm text-muted-foreground mt-1">Perbandingan mingguan penjualan Anda</p>
        </div>
        <div className="flex gap-1 rounded-lg bg-muted p-1 flex-shrink-0">
          {periods.map((p) => (
            <Button
              key={p}
              size="sm"
              variant="ghost"
              onClick={() => setPeriod(p)}
              className={`h-8 rounded-md px-3 text-xs font-semibold transition-all ${
                period === p 
                  ? "bg-background text-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {p}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-6 h-72 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="thisWeekFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.45 0.14 165)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="oklch(0.45 0.14 165)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="lastWeekFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.78 0.19 55)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="oklch(0.78 0.19 55)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.91 0.018 150)" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="oklch(0.54 0.03 165)"
              fontSize={12}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke="oklch(0.54 0.03 165)"
              fontSize={12}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatRupiah(v as number, { compact: true })}
            />
            <Tooltip
              contentStyle={{
                background: "oklch(1 0 0)",
                border: "1px solid oklch(0.91 0.018 150)",
                borderRadius: 12,
                fontSize: 13,
                boxShadow: "0 12px 32px oklch(0.16 0.05 165 / 0.12)",
              }}
              formatter={(v: number) => formatRupiah(v)}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 16 }} />
            <Area
              type="monotone"
              dataKey="lastWeek"
              name="Minggu Lalu"
              stroke="oklch(0.78 0.19 55)"
              strokeWidth={2.5}
              fill="url(#lastWeekFill)"
            />
            <Area
              type="monotone"
              dataKey="thisWeek"
              name="Minggu Ini"
              stroke="oklch(0.45 0.14 165)"
              strokeWidth={3}
              fill="url(#thisWeekFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
