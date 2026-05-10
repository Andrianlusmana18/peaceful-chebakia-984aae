import { Card } from "@/components/ui/card";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from "recharts";

const COLORS = [
  "oklch(0.45 0.14 165)",
  "oklch(0.78 0.19 55)",
  "oklch(0.63 0.16 155)",
  "oklch(0.65 0.15 200)",
  "oklch(0.70 0.20 35)",
];

interface CategoryDonutProps {
  data: { name: string; value: number }[];
}

export function CategoryDonut({ data }: CategoryDonutProps) {
  const total = data.reduce((s, c) => s + c.value, 0);
  const top = data[0];
  const topPct = total > 0 && top ? Math.round((top.value / total) * 100) : 0;

  return (
    <Card className="border border-border/50 p-5 md:p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] transition-all">
      <h3 className="text-lg font-bold">Kategori Terlaris</h3>
      <p className="text-sm text-muted-foreground mt-1">Distribusi penjualan per kategori</p>

      <div className="mt-4 grid grid-cols-[1fr_auto] gap-4 items-start">
        <div className="relative h-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "oklch(1 0 0)",
                  border: "1px solid oklch(0.91 0.018 150)",
                  borderRadius: 12,
                  fontSize: 12,
                  boxShadow: "0 12px 32px oklch(0.16 0.05 165 / 0.12)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold leading-none">{topPct}%</span>
            <span className="mt-2 text-[10px] uppercase font-semibold tracking-wider text-muted-foreground text-center max-w-[60px]">
              {top?.name ?? "-"}
            </span>
          </div>
        </div>

        <ul className="space-y-2 text-sm min-w-max">
          {data.slice(0, 5).map((c, i) => (
            <li key={c.name} className="flex items-center gap-2.5">
              <span
                className="h-3 w-3 rounded-full shadow-sm flex-shrink-0"
                style={{ background: COLORS[i % COLORS.length] }}
              />
              <span className="text-muted-foreground truncate">{c.name}</span>
              <span className="ml-auto font-bold flex-shrink-0">{c.value}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
