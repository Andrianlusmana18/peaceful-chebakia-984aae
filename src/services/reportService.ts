import { supabase } from "@/lib/supabase";
import { getProducts } from "./productService";
import type { Product } from "@/types";

export interface ChartDataPoint {
  date: string;
  pendapatan: number;
}

export interface DashboardReport {
  totalPendapatan: number;
  pesananSelesai: number;
  produkTerjual: number;
  chartData: ChartDataPoint[];
  topProducts: Product[];
}

export async function getDashboardReport(): Promise<DashboardReport> {
  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select("id, total, created_at, status")
    .ilike("status", "%selesai%");

  if (orderError) throw new Error(orderError.message);

  const orders = orderData || [];
  
  let totalPendapatan = 0;
  let pesananSelesai = orders.length;

  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const chartDataMap = new Map<string, number>();
  last7Days.forEach(d => {
    const key = d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
    chartDataMap.set(key, 0);
  });

  orders.forEach((o) => {
    totalPendapatan += Number(o.total || 0);

    const oDate = new Date(o.created_at);
    oDate.setHours(0, 0, 0, 0);
    
    const key = oDate.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
    if (chartDataMap.has(key)) {
      chartDataMap.set(key, chartDataMap.get(key)! + Number(o.total || 0));
    }
  });

  const chartData = Array.from(chartDataMap.entries()).map(([date, pendapatan]) => ({
    date,
    pendapatan
  }));

  const products = await getProducts();
  const topProducts = [...products]
    .filter(p => p.totalTerjual > 0)
    .sort((a, b) => b.totalTerjual - a.totalTerjual)
    .slice(0, 5);

  const produkTerjual = products.reduce((sum, p) => sum + p.totalTerjual, 0);

  return {
    totalPendapatan,
    pesananSelesai,
    produkTerjual,
    chartData,
    topProducts
  };
}
