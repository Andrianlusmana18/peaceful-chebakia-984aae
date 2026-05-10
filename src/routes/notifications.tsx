import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { formatRupiah } from "@/lib/format";
import {
  ShoppingBag,
  AlertTriangle,
  UserPlus,
  RefreshCw,
  Bell,
  CheckCircle2,
  Package,
  Clock,
} from "lucide-react";

export const Route = createFileRoute("/notifications")({
  component: NotificationsPage,
});

type NotifType = "order" | "lowstock" | "newuser";

interface Notif {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  time: Date;
  isUrgent?: boolean;
}

function timeAgo(date: Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return "Baru saja";
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  if (diff < 172800) return "Kemarin";
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

function NotifIcon({ type, isUrgent }: { type: NotifType; isUrgent?: boolean }) {
  const base = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full";
  if (type === "order") return (
    <div className={`${base} bg-blue-100`}>
      <ShoppingBag className="h-5 w-5 text-blue-600" />
    </div>
  );
  if (type === "lowstock") return (
    <div className={`${base} ${isUrgent ? "bg-red-100" : "bg-orange-100"}`}>
      <AlertTriangle className={`h-5 w-5 ${isUrgent ? "text-red-600" : "text-orange-500"}`} />
    </div>
  );
  return (
    <div className={`${base} bg-green-100`}>
      <UserPlus className="h-5 w-5 text-green-600" />
    </div>
  );
}

function NotificationsPage() {
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | NotifType>("all");

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const results: Notif[] = [];

      // --- 1. Pesanan baru (48 jam terakhir) ---
      const since48h = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
      const { data: orders } = await supabase
        .from("orders")
        .select("id, invoice_number, total, status, created_at")
        .gte("created_at", since48h)
        .order("created_at", { ascending: false })
        .limit(20);

      (orders || []).forEach((o: any) => {
        const inv = o.invoice_number || o.id?.slice(0, 8).toUpperCase();
        const status = o.status?.toLowerCase() || "";
        results.push({
          id: `order-${o.id}`,
          type: "order",
          title: `Pesanan Baru • ${inv}`,
          message: `Total ${formatRupiah(Number(o.total))} — Status: ${o.status || "Diterima"}`,
          time: new Date(o.created_at),
          isUrgent: status.includes("diterima"),
        });
      });

      // --- 2. Stok menipis ---
      // Pakai query manual karena RPC tidak tersedia
      const { data: allProds } = await supabase
        .from("products")
        .select("id, nama, stock, min_stok")
        .order("stock", { ascending: true })
        .limit(50);

      (allProds || []).forEach((p: any) => {
        const stok = Number(p.stock ?? 0);
        const min = Number(p.min_stok ?? 5);
        if (stok <= min) {
          results.push({
            id: `stock-${p.id}`,
            type: "lowstock",
            title: stok === 0 ? `Stok Habis! — ${p.nama}` : `Stok Menipis — ${p.nama}`,
            message: stok === 0
              ? "Produk ini sudah habis. Segera lakukan restok!"
              : `Sisa stok: ${stok} unit (minimum ${min} unit)`,
            time: new Date(),
            isUrgent: stok === 0,
          });
        }
      });

      // --- 3. Pelanggan baru (7 hari terakhir) ---
      const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { data: users } = await supabase
        .from("users")
        .select("id, nama_lengkap, name, created_at")
        .gte("created_at", since7d)
        .order("created_at", { ascending: false })
        .limit(10);

      (users || []).forEach((u: any) => {
        const nama = u.nama_lengkap || u.name || "Pelanggan Baru";
        results.push({
          id: `user-${u.id}`,
          type: "newuser",
          title: `Pelanggan Baru Bergabung`,
          message: `${nama} baru saja mendaftar di ADA HILAL.`,
          time: new Date(u.created_at),
        });
      });

      // Sort semua berdasarkan waktu terbaru
      results.sort((a, b) => b.time.getTime() - a.time.getTime());
      setNotifs(results);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 60000); // auto-refresh setiap 1 menit
    return () => clearInterval(interval);
  }, [fetchAll]);

  const filtered = filter === "all" ? notifs : notifs.filter((n) => n.type === filter);
  const orderCount = notifs.filter((n) => n.type === "order" && n.isUrgent).length;
  const stockCount = notifs.filter((n) => n.type === "lowstock").length;

  const tabs = [
    { key: "all", label: "Semua", count: notifs.length },
    { key: "order", label: "Pesanan", count: notifs.filter(n => n.type === "order").length },
    { key: "lowstock", label: "Stok", count: stockCount },
    { key: "newuser", label: "Pelanggan", count: notifs.filter(n => n.type === "newuser").length },
  ] as const;

  return (
    <>
      <AppHeader
        title="Notifikasi"
        subtitle="Log aktivitas toko secara real-time"
      />
      <div className="space-y-5 p-4 md:p-6 max-w-3xl">

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="flex items-center gap-4 p-4 shadow-[var(--shadow-soft)]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100">
              <ShoppingBag className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">{orderCount}</div>
              <div className="text-xs text-muted-foreground">Pesanan Perlu Diproses</div>
            </div>
          </Card>
          <Card className="flex items-center gap-4 p-4 shadow-[var(--shadow-soft)]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100">
              <Package className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">{stockCount}</div>
              <div className="text-xs text-muted-foreground">Produk Stok Menipis</div>
            </div>
          </Card>
        </div>

        {/* Filter Tabs + Refresh */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  filter === tab.key
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted"
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    filter === tab.key ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
          <Button
            onClick={fetchAll}
            variant="outline"
            size="sm"
            className="h-8 rounded-xl text-xs"
          >
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Perbarui
          </Button>
        </div>

        {/* Notification List */}
        <Card className="overflow-hidden p-0 shadow-[var(--shadow-soft)]">
          {isLoading && notifs.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
              <RefreshCw className="h-7 w-7 animate-spin" />
              <p className="text-sm">Memuat aktivitas toko...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
              <CheckCircle2 className="h-12 w-12 opacity-20" />
              <p className="text-sm font-medium">Tidak ada notifikasi</p>
              <p className="text-xs">Semua aktivitas toko dalam kondisi baik!</p>
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {filtered.map((notif) => (
                <div
                  key={notif.id}
                  className={`flex items-start gap-4 px-5 py-4 transition-colors hover:bg-muted/30 ${
                    notif.isUrgent ? "border-l-4 border-l-red-400 bg-red-50/30" : ""
                  }`}
                >
                  <NotifIcon type={notif.type} isUrgent={notif.isUrgent} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {notif.title}
                      </p>
                      {notif.isUrgent && (
                        <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-600">
                          PERLU AKSI
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-muted-foreground leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground/70">
                      <Clock className="h-3 w-3" />
                      {timeAgo(notif.time)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Auto-refresh note */}
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground px-1">
          <Bell className="h-3 w-3" />
          Halaman ini otomatis memperbarui aktivitas setiap 1 menit.
        </p>

      </div>
    </>
  );
}
