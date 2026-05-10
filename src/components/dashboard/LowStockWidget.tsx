import { Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ChevronRight } from "lucide-react";
import type { Product } from "@/types";

interface LowStockWidgetProps {
  products: Product[];
}

export function LowStockWidget({ products }: LowStockWidgetProps) {
  const low = products.filter((p) => p.stok <= p.minStok).slice(0, 5);
  return (
    <Card className="border border-border/50 p-5 md:p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/15 text-destructive flex-shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Stok Menipis</h3>
            <p className="text-sm text-muted-foreground">{low.length} produk perlu restok</p>
          </div>
        </div>
        <Button asChild variant="ghost" size="sm" className="text-accent hover:bg-accent/10">
          <Link to="/inventory" className="flex items-center gap-1">
            Kelola <ChevronRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <ul className="mt-4 space-y-2.5">
        {low.map((p) => (
          <li
            key={p.productId}
            className="flex items-center gap-3 rounded-lg border border-border/50 bg-background/50 hover:bg-muted/40 p-3 transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary/25 to-accent/25 text-xs font-bold text-primary flex-shrink-0">
              {p.merek.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{p.nama}</p>
              <p className="text-xs text-muted-foreground">Min. {p.minStok} {p.satuan}</p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                p.stok === 0
                  ? "bg-destructive/20 text-destructive"
                  : "bg-warning/20 text-warning-foreground"
              }`}
            >
              {p.stok} {p.satuan}
            </span>
          </li>
        ))}
      </ul>

      {low.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="text-4xl mb-2">✅</div>
          <p className="text-sm font-semibold text-foreground">Semua stok aman</p>
          <p className="text-xs text-muted-foreground mt-1">Tidak ada produk yang menipis</p>
        </div>
      )}
    </Card>
  );
}
