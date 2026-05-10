import { Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatRupiah } from "@/lib/format";
import { ChevronRight } from "lucide-react";
import type { Order } from "@/types";

interface RecentOrdersProps {
  orders: Order[];
}

export function RecentOrders({ orders }: RecentOrdersProps) {
  const recent = orders.slice(0, 5);
  return (
    <Card className="border border-border/50 p-5 md:p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] transition-all overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h3 className="text-lg font-bold">Pesanan Terbaru</h3>
          <p className="text-sm text-muted-foreground mt-1">5 transaksi terakhir</p>
        </div>
        <Button asChild variant="ghost" size="sm" className="text-accent hover:bg-accent/10 w-fit">
          <Link to="/orders" className="flex items-center gap-1">
            Lihat Semua <ChevronRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase font-bold tracking-wider text-muted-foreground border-b border-border/50">
              <th className="pb-3 px-3 first:pl-0 last:pr-0">ID Pesanan</th>
              <th className="pb-3 px-3 hidden sm:table-cell">Pelanggan</th>
              <th className="pb-3 px-3">Total</th>
              <th className="pb-3 px-3 hidden md:table-cell">Metode</th>
              <th className="pb-3 px-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {recent.map((o) => (
              <tr key={o.orderId} className="hover:bg-muted/30 transition-colors">
                <td className="px-3 py-4 first:pl-0 last:pr-0">
                  <span className="font-mono text-xs font-bold text-primary">#{o.orderId}</span>
                </td>
                <td className="px-3 py-4 hidden sm:table-cell">
                  <span className="text-foreground">{o.pembeli.namaLengkap}</span>
                </td>
                <td className="px-3 py-4">
                  <span className="font-bold text-foreground">{formatRupiah(o.total)}</span>
                </td>
                <td className="px-3 py-4 hidden md:table-cell">
                  <span className="capitalize text-muted-foreground text-sm">{o.metodePembayaran}</span>
                </td>
                <td className="px-3 py-4">
                  <StatusBadge status={o.statusPesanan} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
