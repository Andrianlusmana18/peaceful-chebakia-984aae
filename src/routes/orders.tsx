import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search, Printer, Download } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatRupiah } from "@/lib/format";
import { getOrders, updateOrderStatus } from "@/services/orderService";
import type { Order, StatusPesanan } from "@/types";

export const Route = createFileRoute("/orders")({
  component: OrdersPage,
});

const tabs: { key: "all" | StatusPesanan; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "diterima", label: "Baru" },
  { key: "diproses", label: "Diproses" },
  { key: "dikirim", label: "Dikirim" },
  { key: "selesai", label: "Selesai" },
  { key: "dibatalkan", label: "Dibatalkan" },
];

function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<(typeof tabs)[number]["key"]>("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      setError("");
      try {
        const data = await getOrders();
        if (active) setOrders(data);
      } catch (err) {
        console.error(err);
        if (active) setError("Gagal memuat pesanan dari server.");
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      // Reload from server to ensure data is fresh
      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      console.error(err);
      setError("Gagal memperbarui status pesanan.");
    }
  };

  const filtered = useMemo(
    () =>
      orders.filter(
        (o) =>
          (tab === "all" || o.statusPesanan === tab) &&
          (q === "" ||
            o.orderId.toLowerCase().includes(q.toLowerCase()) ||
            o.pembeli.namaLengkap.toLowerCase().includes(q.toLowerCase())),
      ),
    [orders, tab, q],
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    for (const o of orders) map[o.statusPesanan] = (map[o.statusPesanan] ?? 0) + 1;
    return map;
  }, [orders]);

  // ── Fungsi cetak / export ──────────────────────────────────────
  const buildOrderHTML = (orderList: Order[]) => {
    const rows = orderList.map((o) => {
      const produkList = o.items
        .map((item) => `${item.nama} x${item.qty} (${formatRupiah(item.harga)})`)
        .join("<br/>");

      return `
        <tr>
          <td>${o.invoiceNumber || o.orderId.slice(0, 8).toUpperCase()}</td>
          <td>${o.pembeli.namaLengkap}</td>
          <td>${o.pembeli.alamatLengkap}, ${o.pembeli.kecamatan}, ${o.pembeli.kelurahan}, ${o.pembeli.kodePos}</td>
          <td>${produkList}</td>
          <td style="text-align:center">${o.items.reduce((s, i) => s + i.qty, 0)}</td>
          <td>
            Subtotal: ${formatRupiah(o.subtotal)}<br/>
            Ongkir: ${formatRupiah(o.ongkosKirim)}<br/>
            <strong>Total: ${formatRupiah(o.total)}</strong>
          </td>
          <td>${o.metodePembayaran.toUpperCase()}</td>
          <td>${o.statusPesanan}</td>
        </tr>`;
    }).join("");

    return `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <title>Laporan Pesanan ADA HILAL</title>
        <style>
          * { font-family: Arial, sans-serif; font-size: 12px; }
          body { padding: 24px; }
          h1 { font-size: 18px; color: #1a4d2e; margin-bottom: 4px; }
          p { color: #555; margin: 0 0 16px; }
          table { width: 100%; border-collapse: collapse; }
          th { background: #1a4d2e; color: #fff; padding: 8px 10px; text-align: left; font-size: 11px; }
          td { padding: 7px 10px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
          tr:nth-child(even) td { background: #f9fafb; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <h1>📦 Laporan Pesanan — ADA HILAL</h1>
        <p>Dicetak pada: ${new Date().toLocaleString("id-ID")} &nbsp;|&nbsp; Total: ${orderList.length} pesanan</p>
        <table>
          <thead>
            <tr>
              <th>ID Pesanan</th>
              <th>Nama Pelanggan</th>
              <th>Alamat Lengkap</th>
              <th>Produk Dibeli</th>
              <th>Total Item</th>
              <th>Rincian Harga</th>
              <th>Metode Bayar</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
      </html>`;
  };

  const openPrint = (html: string) => {
    const win = window.open("", "_blank", "width=1200,height=700");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 500);
  };

  const handleCetak = (order: Order) => openPrint(buildOrderHTML([order]));
  const handleCetakSemua = () => openPrint(buildOrderHTML(filtered));

  return (
    <>
      <AppHeader title="Pesanan Masuk" subtitle="Kelola dan proses pesanan pelanggan" />
      <div className="space-y-5 p-4 md:p-6">
        {error ? (
          <Card className="border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </Card>
        ) : null}

        {/* Tabs */}
        <Card className="p-2 shadow-[var(--shadow-soft)]">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`group relative shrink-0 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                  tab === t.key
                    ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {t.label}
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    tab === t.key
                      ? "bg-[var(--gold)] text-[var(--gold-foreground)]"
                      : "bg-muted-foreground/10 text-muted-foreground"
                  }`}
                >
                  {counts[t.key] ?? 0}
                </span>
              </button>
            ))}
          </div>
        </Card>

        {/* Search bar + Cetak Semua */}
        <Card className="flex flex-col gap-3 p-4 shadow-[var(--shadow-soft)] md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari ID pesanan atau nama pelanggan…"
              className="h-11 rounded-xl pl-9 bg-muted/40 border-transparent"
            />
          </div>
          <Button
            onClick={handleCetakSemua}
            variant="outline"
            className="h-11 shrink-0 rounded-xl border-primary/30 text-primary hover:bg-primary/5 gap-2"
          >
            <Download className="h-4 w-4" />
            Cetak Semua ({filtered.length})
          </Button>
        </Card>

        {/* Orders table */}
        <Card className="overflow-hidden p-0 shadow-[var(--shadow-soft)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium">ID Pesanan</th>
                  <th className="px-3 py-3 font-medium">Tanggal</th>
                  <th className="px-3 py-3 font-medium">Pembeli</th>
                  <th className="px-3 py-3 font-medium">Items</th>
                  <th className="px-3 py-3 font-medium">Total</th>
                  <th className="px-3 py-3 font-medium">Pembayaran</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoading ? (
                  <tr>
                    <td
                      className="px-5 py-10 text-center text-sm text-muted-foreground"
                      colSpan={7}
                    >
                      Memuat pesanan dari server...
                    </td>
                  </tr>
                ) : null}
                {filtered.map((o) => {
                  const date = new Date(o.createdAt);
                  return (
                    <tr key={o.orderId} className="hover:bg-muted/30 group">
                      <td className="px-5 py-4">
                        <div className="font-mono text-xs font-bold text-primary">
                          {o.invoiceNumber ? o.invoiceNumber : `#${o.orderId.substring(0, 8).toUpperCase()}`}
                        </div>
                      </td>
                      <td className="px-3 py-4 text-muted-foreground">
                        {date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" })}
                        <div className="text-[11px]">
                          {date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-glow text-xs font-bold text-primary-foreground">
                            {o.pembeli.namaLengkap
                              .split(" ")
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-medium">{o.pembeli.namaLengkap}</div>
                            <div className="truncate text-xs text-muted-foreground">
                              {o.pembeli.kecamatan}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 text-muted-foreground">{o.items.length} produk</td>
                      <td className="px-3 py-4 font-semibold">{formatRupiah(o.total)}</td>
                      <td className="px-3 py-4">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            {o.metodePembayaran === "cod" ? "COD (Bayar di Tempat)" : "Transfer Bank"}
                          </span>
                          <StatusBadge status={o.statusPembayaran} type="pembayaran" />
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <StatusBadge status={o.statusPesanan} />
                      </td>
                      <td className="px-3 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleCetak(o)}
                            className="h-8 w-8 rounded-lg p-0 text-muted-foreground hover:text-primary hover:bg-primary/5"
                            title="Cetak pesanan ini"
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                          {o.statusPesanan === "diterima" && (
                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white min-w-[80px] shadow-sm font-medium" onClick={() => handleUpdateStatus(o.orderId, "Diproses")}>
                              Proses
                            </Button>
                          )}
                          {o.statusPesanan === "diproses" && (
                            <Button size="sm" className="bg-orange-500 hover:bg-orange-600 text-white min-w-[80px] shadow-sm font-medium" onClick={() => handleUpdateStatus(o.orderId, "Dikirim")}>
                              Kirim
                            </Button>
                          )}
                          {o.statusPesanan === "dikirim" && (
                            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white min-w-[80px] shadow-sm font-medium" onClick={() => handleUpdateStatus(o.orderId, "Selesai")}>
                              Selesaikan
                            </Button>
                          )}
                          {(o.statusPesanan === "selesai" || o.statusPesanan === "dibatalkan") && (
                            <span className="text-xs text-muted-foreground/50 font-medium italic">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!isLoading && filtered.length === 0 ? (
                  <tr>
                    <td
                      className="px-5 py-10 text-center text-sm text-muted-foreground"
                      colSpan={8}
                    >
                      Belum ada data pesanan.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border/60 bg-muted/30 px-5 py-3 text-xs text-muted-foreground">
            <span>
              Menampilkan 1 - {filtered.length} dari {orders.length} pesanan
            </span>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" disabled>
                ‹
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                1
              </Button>
              <Button size="sm" variant="ghost">
                ›
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
