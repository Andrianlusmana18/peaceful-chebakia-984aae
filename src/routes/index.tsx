import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { DollarSign, ShoppingBag, Users, Package } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { KPICard } from "@/components/dashboard/KPICard";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { CategoryDonut } from "@/components/dashboard/CategoryDonut";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { LowStockWidget } from "@/components/dashboard/LowStockWidget";
import { formatRupiah } from "@/lib/format";
import { getOrders } from "@/services/orderService";
import { getProducts } from "@/services/productService";
import type { Order, Product } from "@/types";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      try {
        const [productsData, ordersData] = await Promise.all([getProducts(), getOrders()]);
        if (!active) return;
        setProducts(productsData);
        setOrders(ordersData);
      } catch (error) {
        console.error(error);
        if (!active) return;
        setProducts([]);
        setOrders([]);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);
  const metrics = useMemo(() => {
    const todayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === todayKey);
    const revenueToday = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const lowStockCount = products.filter((p) => p.stok <= p.minStok).length;
    const activeProducts = products.filter((p) => p.isActive).length;
    const uniqueCustomers = new Set(orders.map((o) => o.userId).filter(Boolean)).size;
    return {
      revenueToday,
      todayOrdersCount: todayOrders.length,
      activeProducts,
      lowStockCount,
      uniqueCustomers,
    };
  }, [orders, products, todayKey]);

  const chartData = useMemo(() => {
    const weekDays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    const result: { date: string; thisWeek: number; lastWeek: number }[] = [];

    for (let i = 6; i >= 0; i -= 1) {
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      currentDate.setDate(currentDate.getDate() - i);
      const previousDate = new Date(currentDate);
      previousDate.setDate(previousDate.getDate() - 7);

      const currentKey = currentDate.toISOString().slice(0, 10);
      const previousKey = previousDate.toISOString().slice(0, 10);

      const thisWeek = orders
        .filter((o) => o.createdAt.slice(0, 10) === currentKey)
        .reduce((sum, o) => sum + o.total, 0);
      const lastWeek = orders
        .filter((o) => o.createdAt.slice(0, 10) === previousKey)
        .reduce((sum, o) => sum + o.total, 0);

      result.push({
        date: weekDays[currentDate.getDay()],
        thisWeek,
        lastWeek,
      });
    }

    return result;
  }, [orders]);

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      const current = map.get(p.kategori) ?? 0;
      map.set(p.kategori, current + p.totalTerjual);
    });

    const total = Array.from(map.values()).reduce((sum, value) => sum + value, 0);
    const entries = Array.from(map.entries()).map(([name, value]) => ({
      name,
      value: total > 0 ? Math.round((value / total) * 100) : 0,
    }));

    return entries.sort((a, b) => b.value - a.value);
  }, [products]);

  const recentOrders = useMemo(
    () => [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [orders],
  );

  return (
    <>
      <AppHeader title="Dashboard Overview" subtitle="Ringkasan operasional toko hari ini" />
      <div className="space-y-6 p-4 md:p-6">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/80 to-primary/60 p-6 md:p-8 text-primary-foreground shadow-[var(--shadow-card)]">
          <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent/25 blur-3xl" />
          <div className="absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative z-10">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-foreground/80">
              📊 Dashboard Overview
            </p>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold leading-tight">Halo, Pak Hilal 👋</h2>
            <p className="mt-3 max-w-2xl text-base text-primary-foreground/90">
              Toko ADA HILAL berjalan dengan baik hari ini. Anda memiliki{" "}
              <span className="font-bold text-accent bg-accent/20 px-3 py-1 rounded-full inline-block">
                {metrics.todayOrdersCount} pesanan baru
              </span>{" "}
              yang perlu diproses segera.
            </p>
          </div>
        </div>

        {/* KPI grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KPICard
            label="Total Pendapatan Hari Ini"
            value={formatRupiah(metrics.revenueToday)}
            icon={DollarSign}
            tone="accent"
            loading={isLoading}
          />
          <KPICard
            label="Pesanan Masuk Hari Ini"
            value={`${metrics.todayOrdersCount}`}
            icon={ShoppingBag}
            tone="accent"
            loading={isLoading}
          />
          <KPICard
            label="Produk Aktif"
            value={`${metrics.activeProducts}`}
            icon={Package}
            tone="success"
            hint={`${metrics.lowStockCount} hampir habis`}
            loading={isLoading}
          />
          <KPICard
            label="Pelanggan Unik"
            value={`${metrics.uniqueCustomers}`}
            icon={Users}
            tone="primary"
            loading={isLoading}
          />
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RevenueChart data={chartData} />
          </div>
          <div>
            <CategoryDonut data={categoryData} />
          </div>
        </div>

        {/* Bottom */}
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RecentOrders orders={recentOrders} />
          </div>
          <div>
            <LowStockWidget products={products} />
          </div>
        </div>
      </div>
    </>
  );
}
