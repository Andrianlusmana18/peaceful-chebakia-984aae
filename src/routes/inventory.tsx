import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProducts, updateProductStock } from "@/services/productService";
import type { Product } from "@/types";
import { AlertTriangle, Save, Search, PackageSearch, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/inventory")({
  component: InventoryPage,
});

function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [q, setQ] = useState("");
  const [editedStocks, setEditedStocks] = useState<Record<string, number>>({});
  const [isSaving, setIsSaving] = useState<Record<string, boolean>>({});

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat data stok produk.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleStockChange = (productId: string, val: string) => {
    const num = parseInt(val, 10);
    if (isNaN(num)) return;
    setEditedStocks(prev => ({ ...prev, [productId]: num }));
  };

  const handleSaveStock = async (productId: string) => {
    const newStock = editedStocks[productId];
    if (newStock === undefined) return;

    try {
      setIsSaving(prev => ({ ...prev, [productId]: true }));
      await updateProductStock(productId, newStock);
      
      setProducts(prev => prev.map(p => 
        p.productId === productId ? { ...p, stok: newStock } : p
      ));
      
      setEditedStocks(prev => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
      
      toast.success("Stok berhasil diperbarui!");
    } catch (error) {
      console.error(error);
      toast.error("Gagal memperbarui stok.");
    } finally {
      setIsSaving(prev => ({ ...prev, [productId]: false }));
    }
  };

  const filteredProducts = products.filter(p => 
    p.nama.toLowerCase().includes(q.toLowerCase()) || 
    p.merek.toLowerCase().includes(q.toLowerCase())
  );

  const lowStockProducts = products.filter(p => p.stok <= p.minStok || p.stok === 0);

  if (isLoading && products.length === 0) {
    return (
      <>
        <AppHeader title="Stok & Inventori" subtitle="Memuat data..." />
        <div className="flex h-[50vh] items-center justify-center">
          <div className="text-muted-foreground flex flex-col items-center gap-2">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span>Memuat data inventori...</span>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AppHeader 
        title="Stok & Inventori" 
        subtitle="Kelola dan perbarui jumlah ketersediaan produk" 
      />
      <div className="space-y-6 p-4 md:p-6">

        {/* Low Stock Alert Section */}
        {lowStockProducts.length > 0 && (
          <Card className="border-warning/50 bg-warning/10 p-5 shadow-[var(--shadow-soft)] relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-10 p-4 transform translate-x-4 -translate-y-4">
              <AlertTriangle className="w-32 h-32 text-warning" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-warning/20 text-warning rounded-lg">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-warning-foreground uppercase tracking-wider">Perhatian: Stok Menipis!</h3>
                  <p className="text-xs text-warning-foreground/80 mt-0.5">Ada {lowStockProducts.length} produk yang stoknya hampir atau sudah habis.</p>
                </div>
              </div>
              
              <div className="flex gap-3 overflow-x-auto pb-2">
                {lowStockProducts.map(p => (
                  <div key={p.productId} className="bg-white/60 backdrop-blur-sm border border-warning/20 p-3 rounded-xl min-w-[200px] flex-shrink-0">
                    <div className="text-xs font-semibold truncate mb-1 text-foreground">{p.nama}</div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-muted-foreground">{p.merek}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${p.stok === 0 ? 'bg-destructive/10 text-destructive' : 'bg-warning/20 text-warning-foreground'}`}>
                        {p.stok} {p.satuan}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* Search and Table */}
        <Card className="flex flex-col gap-3 p-4 shadow-[var(--shadow-soft)] md:flex-row md:items-center md:p-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari produk berdasarkan nama atau merek..."
              className="h-11 rounded-xl pl-9 bg-muted/40 border-transparent"
            />
          </div>
          <Button onClick={fetchProducts} variant="outline" className="h-11 rounded-xl">
            <RefreshCw className={`mr-1.5 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} /> Muat Ulang
          </Button>
        </Card>

        <Card className="overflow-hidden p-0 shadow-[var(--shadow-soft)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-4 font-medium w-16">Foto</th>
                  <th className="px-3 py-4 font-medium">Informasi Produk</th>
                  <th className="px-3 py-4 font-medium">Batas Minimum</th>
                  <th className="px-3 py-4 font-medium w-48 text-center">Update Stok Fisik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredProducts.map((p) => {
                  const currentEditedStock = editedStocks[p.productId];
                  const hasChanged = currentEditedStock !== undefined && currentEditedStock !== p.stok;
                  const isZero = (currentEditedStock ?? p.stok) === 0;

                  return (
                    <tr key={p.productId} className="hover:bg-muted/30 group">
                      <td className="px-5 py-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg overflow-hidden bg-gradient-to-br from-primary/10 to-[var(--gold)]/20 text-xs font-bold text-primary">
                          {p.imageUrls && p.imageUrls.length > 0 && p.imageUrls[0] ? (
                            <img src={p.imageUrls[0]} alt={p.nama} className="h-full w-full object-cover" />
                          ) : (
                            p.merek.slice(0, 2).toUpperCase()
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-primary text-sm mb-1">{p.nama}</div>
                          <div className="flex gap-2 text-[10px] uppercase tracking-wider font-medium text-muted-foreground">
                            <span>{p.merek}</span>
                            <span>•</span>
                            <span className="bg-muted px-1.5 py-0.5 rounded-md">{p.kategori}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <span className="text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                          {p.minStok} {p.satuan}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <div className="relative">
                            <Input 
                              type="number"
                              min="0"
                              value={currentEditedStock ?? p.stok}
                              onChange={(e) => handleStockChange(p.productId, e.target.value)}
                              className={`w-28 text-center font-bold font-mono h-10 ${hasChanged ? 'border-[var(--gold)] bg-[var(--gold)]/5' : ''} ${isZero ? 'text-destructive' : ''}`}
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground uppercase pointer-events-none">
                              {p.satuan}
                            </span>
                          </div>
                          
                          {hasChanged && (
                            <Button 
                              size="icon" 
                              onClick={() => handleSaveStock(p.productId)}
                              disabled={isSaving[p.productId]}
                              className="h-10 w-10 bg-[var(--gold)] hover:bg-[var(--gold)]/90 text-[var(--gold-foreground)] shadow-[var(--shadow-gold)] shrink-0 transition-all duration-300"
                            >
                              {isSaving[p.productId] ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-12 text-center text-sm text-muted-foreground">
                      <div className="flex flex-col items-center gap-3">
                        <PackageSearch className="w-12 h-12 opacity-20" />
                        <p>Tidak ada produk yang ditemukan.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

      </div>
    </>
  );
}
