import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface KPICardProps {
  label: string;
  value: string;
  delta?: number;
  hint?: string;
  icon: LucideIcon;
  tone?: "primary" | "accent" | "success" | "destructive";
  loading?: boolean;
}

const tones = {
  primary: {
    bg: "bg-primary/15",
    text: "text-primary",
    border: "border-primary/30",
    iconBg: "bg-primary/20 text-primary"
  },
  accent: {
    bg: "bg-accent/15",
    text: "text-accent",
    border: "border-accent/30",
    iconBg: "bg-accent/20 text-accent"
  },
  success: {
    bg: "bg-success/15",
    text: "text-success",
    border: "border-success/30",
    iconBg: "bg-success/20 text-success"
  },
  destructive: {
    bg: "bg-destructive/15",
    text: "text-destructive",
    border: "border-destructive/30",
    iconBg: "bg-destructive/20 text-destructive"
  },
};

export function KPICard({
  label,
  value,
  delta,
  hint,
  icon: Icon,
  tone = "primary",
  loading = false,
}: KPICardProps) {
  const positive = (delta ?? 0) >= 0;
  const toneStyles = tones[tone];
  
  return (
    <Card className={cn(
      "group relative overflow-hidden border p-5 transition-all duration-300 hover:shadow-[var(--shadow-card)] hover:-translate-y-1",
      toneStyles.border,
      "shadow-[var(--shadow-soft)]"
    )}>
      <div className={cn("absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity", toneStyles.bg)} />
      <div className="relative flex items-start justify-between gap-3">
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-lg font-semibold", toneStyles.iconBg)}>
          <Icon className="h-6 w-6" />
        </div>
        {typeof delta === "number" && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
              positive ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive",
            )}
          >
            {positive ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="mt-2 text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          {loading ? (
            <span className="inline-block h-8 w-24 bg-muted rounded animate-pulse" />
          ) : (
            value
          )}
        </p>
        {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </Card>
  );
}
