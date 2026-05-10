import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card } from "@/components/ui/card";
import { formatRupiah } from "@/lib/format";
import { getDashboardReport } from "@/services/reportService";
import { 
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area 
} from "recharts";
import { TrendingUp, Package, CheckCircle2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/reports")({
  component: ReportsPage,
});

function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setIsError(false);
      const result = await getDashboardReport();
      setData(result);
    } catch (error) {
      console.error(error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <>
        <AppHeader title="Laporan & Analitik" subtitle="Memuat data..." />
        <div className="flex h-[50vh] items-center justify-center">
          <div className="text-muted-foreground flex flex-col items-center gap-2">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span>Menghitung data laporan...</span>
          </div>
        </div>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <AppHeader title="Laporan & Analitik" subtitle="Gagal memuat" />
        <div className="p-6">
          <Card className="border-destructive/40 bg-destructive/10 p-6 text-center text-destructive shadow-[var(--shadow-soft)]">
            <h3 className="font-semibold text-lg mb-2">Gagal memuat data laporan</h3>
            <p className="mb-4 text-sm opacity-80">Terjadi kesalahan saat mengambil data dari server.</p>
            <Button onClick={fetchData} variant="outline" className="bg-white">Coba Lagi</Button>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <AppHeader 
        title="Laporan & Analitik" 
        subtitle="Ringkasan performa dan penjualan toko Anda" 
      />
      <div className="space-y-6 p-4 md:p-6">
        
        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5 shadow-[var(--shadow-soft)] relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-5 p-4 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-24 h-24" />
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Total Pendapatan</h3>
            </div>
            <div className="text-3xl font-bold text-primary">
              {formatRupiah(data.totalPendapatan)}
            </div>
            <div className="text-xs text-muted-foreground mt-2 font-medium">Dari pesanan selesai</div>
          </Card>

          <Card className="p-5 shadow-[var(--shadow-soft)] relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-5 p-4 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-24 h-24" />
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Pesanan Selesai</h3>
            </div>
            <div className="text-3xl font-bold text-primary">
              {data.pesananSelesai} <span className="text-lg font-medium text-muted-foreground">transaksi</span>
            </div>
            <div className="text-xs text-muted-foreground mt-2 font-medium">Keseluruhan waktu</div>
          </Card>

          <Card className="p-5 shadow-[var(--shadow-soft)] relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-5 p-4 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
              <Package className="w-24 h-24" />
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-orange-100 text-orange-700 rounded-lg">
                <Package className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Produk Terjual</h3>
            </div>
            <div className="text-3xl font-bold text-primary">
              {data.produkTerjual} <span className="text-lg font-medium text-muted-foreground">item</span>
            </div>
            <div className="text-xs text-muted-foreground mt-2 font-medium">Keseluruhan waktu</div>
          </Card>
        </div>

        {/* Charts and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Revenue Chart */}
          <Card className="col-span-1 lg:col-span-2 p-5 shadow-[var(--shadow-soft)]">
            <h3 className="text-lg font-bold text-primary mb-6">Pendapatan 7 Hari Terakhir</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPendapatan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--gold)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--gold)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#6b7280', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#6b7280', fontSize: 12 }}
                    tickFormatter={(value) => `Rp${value / 1000}k`}
                    width={60}
                  />
                  <RechartsTooltip 
                    formatter={(value: number) => [formatRupiah(value), "Pendapatan"]}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: 'var(--shadow-soft)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="pendapatan" 
                    stroke="var(--gold)" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorPendapatan)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Top Products */}
          <Card className="col-span-1 p-5 shadow-[var(--shadow-soft)]">
            <h3 className="text-lg font-bold text-primary mb-6">Produk Terlaris</h3>
            
            {data.topProducts.length > 0 ? (
              <div className="space-y-4">
                {data.topProducts.map((p, idx) => (
                  <div key={p.productId} className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/10 to-[var(--gold)]/20 text-sm font-bold text-primary overflow-hidden">
                      {p.imageUrls && p.imageUrls.length > 0 && p.imageUrls[0] ? (
                        <img src={p.imageUrls[0]} alt={p.nama} className="h-full w-full object-cover" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-sm">{p.nama}</div>
                      <div className="text-xs text-muted-foreground">{formatRupiah(p.totalPendapatan, { compact: true })}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-primary text-sm">{p.totalTerjual}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Terjual</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-[200px] items-center justify-center text-center text-muted-foreground text-sm flex-col gap-2">
                <Package className="w-8 h-8 opacity-20" />
                Belum ada produk terjual.
              </div>
            )}
          </Card>
        </div>

      </div>
    </>
  );
}
