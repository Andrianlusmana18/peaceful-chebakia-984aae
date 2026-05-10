import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/format";
import { createProduct, deleteProduct, getProducts } from "@/services/productService";
import type { Product, KategoriProduk, SatuanProduk } from "@/types";

export const Route = createFileRoute("/products")({
  component: ProductsPage,
});

function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [productsError, setProductsError] = useState("");
  const [q, setQ] = useState("");
  const [kategori, setKategori] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("terbaru");
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    nama: "",
    merek: "",
    kategori: "Sembako" as KategoriProduk,
    deskripsi: "",
    hargaJual: "",
    hargaModal: "",
    stok: "",
    minStok: "",
    satuan: "Pack" as SatuanProduk,
    beratGram: "",
    imageUrl: "",
  });

  const resetForm = () => {
    setFormData({
      nama: "",
      merek: "",
      kategori: "Sembako",
      deskripsi: "",
      hargaJual: "",
      hargaModal: "",
      stok: "",
      minStok: "",
      satuan: "Pack",
      beratGram: "",
      imageUrl: "",
    });
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFormData({ ...formData, imageUrl: "" });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData({ ...formData, imageUrl: String(reader.result ?? "") });
    };
    reader.readAsDataURL(file);
  };

  const loadProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    setProductsError("");
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      console.error(error);
      setProductsError(
        "Gagal memuat produk dari server. Pastikan API aktif dan endpoint /products tersedia.",
      );
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filtered = useMemo(() => {
    let list = products.filter(
      (p) =>
        (kategori === "all" || p.kategori === kategori) &&
        (status === "all" ||
          (status === "aktif" && p.isActive) ||
          (status === "nonaktif" && !p.isActive) ||
          (status === "habis" && p.stok === 0) ||
          (status === "menipis" && p.stok > 0 && p.stok <= p.minStok)) &&
        (q === "" ||
          p.nama.toLowerCase().includes(q.toLowerCase()) ||
          p.merek.toLowerCase().includes(q.toLowerCase())),
    );
    if (sort === "terlaris") list = [...list].sort((a, b) => b.totalTerjual - a.totalTerjual);
    if (sort === "stok") list = [...list].sort((a, b) => a.stok - b.stok);
    return list;
  }, [q, kategori, status, sort, products]);

  const handleAddProduct = async () => {
    if (!formData.nama || !formData.merek || !formData.hargaJual || !formData.stok) {
      alert("Silakan isi semua field yang diperlukan!");
      return;
    }

    setIsSubmitting(true);
    try {
      const newProduct = await createProduct({
        nama: formData.nama,
        merek: formData.merek,
        kategori: formData.kategori,
        deskripsi: formData.deskripsi,
        hargaJual: Number(formData.hargaJual),
        hargaModal: Number(formData.hargaModal) || 0,
        satuan: formData.satuan,
        stok: Number(formData.stok),
        minStok: Number(formData.minStok) || 0,
        beratGram: Number(formData.beratGram) || 0,
        imageUrls: formData.imageUrl ? [formData.imageUrl] : [],
        imagePrimary: formData.imageUrl ? 0 : -1,
      });

      setProducts((prev) => [newProduct, ...prev]);
      resetForm();
      setOpenDialog(false);
      alert("Produk berhasil ditambahkan!");
    } catch (error: any) {
      console.error(error);
      alert(`Gagal menambahkan produk:\n${error?.message || error}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus produk ini?")) {
      setIsDeleting(productId);
      try {
        await deleteProduct(productId);
        setProducts((prev) => prev.filter((p) => p.productId !== productId));
        alert("Produk berhasil dihapus!");
      } catch (error) {
        console.error(error);
        alert("Gagal menghapus produk. Coba lagi.");
      } finally {
        setIsDeleting(null);
      }
    }
  };

  return (
    <>
      <AppHeader
        title="Manajemen Produk"
        subtitle={`${filtered.length} dari ${products.length} produk`}
      />
      <div className="space-y-5 p-4 md:p-6">
        {productsError ? (
          <Card className="border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            {productsError}
            <div className="mt-3">
              <Button variant="outline" size="sm" onClick={() => void loadProducts()}>
                Coba Muat Ulang
              </Button>
            </div>
          </Card>
        ) : null}

        {/* Filters */}
        <Card className="flex flex-col gap-3 p-4 shadow-[var(--shadow-soft)] md:flex-row md:items-center md:p-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama produk atau SKU…"
              className="h-11 rounded-xl pl-9 bg-muted/40 border-transparent"
            />
          </div>
          <div className="grid grid-cols-3 gap-2 md:flex">
            <Select value={kategori} onValueChange={setKategori}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                <SelectItem value="Sembako">Sembako</SelectItem>
                <SelectItem value="Makanan">Makanan</SelectItem>
                <SelectItem value="Minuman">Minuman</SelectItem>
                <SelectItem value="Bumbu">Bumbu</SelectItem>
                <SelectItem value="Kebersihan">Kebersihan</SelectItem>
                <SelectItem value="Kebersihan">Pertanian</SelectItem>
                <SelectItem value="Kebersihan">Rokok</SelectItem>
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="aktif">Aktif</SelectItem>
                <SelectItem value="nonaktif">Nonaktif</SelectItem>
                <SelectItem value="habis">Stok Habis</SelectItem>
                <SelectItem value="menipis">Stok Menipis</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Urutkan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="terbaru">Terbaru</SelectItem>
                <SelectItem value="terlaris">Terlaris</SelectItem>
                <SelectItem value="stok">Stok Terendah</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger asChild>
              <Button className="h-11 rounded-xl bg-[var(--gold)] font-semibold text-[var(--gold-foreground)] shadow-[var(--shadow-gold)] hover:bg-[var(--gold)]/90">
                <Plus className="mr-1.5 h-4 w-4" /> Tambah Produk Baru
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Tambah Produk Baru</DialogTitle>
                <DialogDescription>
                  Isi form di bawah untuk menambahkan produk baru ke toko Anda
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nama">Nama Produk *</Label>
                    <Input
                      id="nama"
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      placeholder="Contoh: Beras Premium 5kg"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="merek">Merek Produk *</Label>
                    <Input
                      id="merek"
                      value={formData.merek}
                      onChange={(e) => setFormData({ ...formData, merek: e.target.value })}
                      placeholder="Contoh: Setra"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="kategori">Kategori *</Label>
                    <Select
                      value={formData.kategori}
                      onValueChange={(value) =>
                        setFormData({ ...formData, kategori: value as KategoriProduk })
                      }
                    >
                      <SelectTrigger id="kategori">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Sembako">Sembako</SelectItem>
                        <SelectItem value="Makanan">Makanan</SelectItem>
                        <SelectItem value="Minuman">Minuman</SelectItem>
                        <SelectItem value="Bumbu">Bumbu</SelectItem>
                        <SelectItem value="Kebersihan">Kebersihan</SelectItem>
                        <SelectItem value="Pertanian">Pertanian</SelectItem>
                        <SelectItem value="Rokok">Rokok</SelectItem>
                        <SelectItem value="Lainnya">Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="satuan">Satuan *</Label>
                    <Select
                      value={formData.satuan}
                      onValueChange={(value) =>
                        setFormData({ ...formData, satuan: value as SatuanProduk })
                      }
                    >
                      <SelectTrigger id="satuan">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pcs">Pcs</SelectItem>
                        <SelectItem value="Kg">Kg</SelectItem>
                        <SelectItem value="Liter">Liter</SelectItem>
                        <SelectItem value="Pack">Pack</SelectItem>
                        <SelectItem value="Botol">Botol</SelectItem>
                        <SelectItem value="Sachet">Sachet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hargaJual">Harga Jual (Rp) *</Label>
                    <Input
                      id="hargaJual"
                      type="number"
                      value={formData.hargaJual}
                      onChange={(e) => setFormData({ ...formData, hargaJual: e.target.value })}
                      placeholder="75000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hargaModal">Harga Modal (Rp)</Label>
                    <Input
                      id="hargaModal"
                      type="number"
                      value={formData.hargaModal}
                      onChange={(e) => setFormData({ ...formData, hargaModal: e.target.value })}
                      placeholder="62000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stok">Jumlah Stok *</Label>
                    <Input
                      id="stok"
                      type="number"
                      value={formData.stok}
                      onChange={(e) => setFormData({ ...formData, stok: e.target.value })}
                      placeholder="42"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="minStok">Minimum Stok</Label>
                    <Input
                      id="minStok"
                      type="number"
                      value={formData.minStok}
                      onChange={(e) => setFormData({ ...formData, minStok: e.target.value })}
                      placeholder="10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deskripsi">Deskripsi Produk</Label>
                  <Textarea
                    id="deskripsi"
                    value={formData.deskripsi}
                    onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                    placeholder="Deskripsi lengkap produk Anda..."
                    className="min-h-24 resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gambarProduk">Gambar Produk</Label>
                  <Input
                    id="gambarProduk"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                  {formData.imageUrl ? (
                    <div className="overflow-hidden rounded-xl border border-border/70">
                      <img
                        src={formData.imageUrl}
                        alt="Preview produk"
                        className="h-40 w-full object-cover"
                      />
                    </div>
                  ) : null}
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={() => void handleAddProduct()}
                    disabled={isSubmitting}
                    className="flex-1 bg-[var(--gold)] font-semibold text-[var(--gold-foreground)] hover:bg-[var(--gold)]/90"
                  >
                    {isSubmitting ? "Menyimpan..." : "Tambah Produk"}
                  </Button>
                  <Button onClick={() => setOpenDialog(false)} variant="outline" className="flex-1">
                    Batal
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </Card>

        {/* Table */}
        <Card className="overflow-hidden p-0 shadow-[var(--shadow-soft)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium w-10">#</th>
                  <th className="px-3 py-3 font-medium">Produk</th>
                  <th className="px-3 py-3 font-medium">Merek</th>
                  <th className="px-3 py-3 font-medium">Kategori</th>
                  <th className="px-3 py-3 font-medium">Harga</th>
                  <th className="px-3 py-3 font-medium">Stok</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium text-right">Pendapatan</th>
                  <th className="px-3 py-3 font-medium text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoadingProducts ? (
                  <tr>
                    <td
                      className="px-5 py-10 text-center text-sm text-muted-foreground"
                      colSpan={9}
                    >
                      Memuat produk dari server...
                    </td>
                  </tr>
                ) : null}
                {filtered.map((p, idx) => (
                  <tr key={p.productId} className="hover:bg-muted/30">
                    <td className="px-5 py-4 text-xs font-semibold text-muted-foreground">
                      {String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-primary/15 to-[var(--gold)]/15 text-xs font-bold text-primary">
                          {p.imageUrls && p.imageUrls.length > 0 && p.imageUrls[0] ? (
                            <img src={p.imageUrls[0]} alt={p.nama} className="h-full w-full object-cover" />
                          ) : (
                            p.merek.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-medium">{p.nama}</div>
                          <div className="text-xs text-muted-foreground">SKU: {p.productId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-muted-foreground">{p.merek}</td>
                    <td className="px-3 py-4">
                      <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                        {p.kategori}
                      </span>
                    </td>
                    <td className="px-3 py-4 font-semibold">{formatRupiah(p.hargaJual)}</td>
                    <td className="px-3 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          p.stok === 0
                            ? "bg-destructive/10 text-destructive"
                            : p.stok <= p.minStok
                              ? "bg-warning/15 text-warning-foreground"
                              : "bg-success/10 text-success"
                        }`}
                      >
                        {p.stok} {p.satuan}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <Switch checked={p.isActive} />
                    </td>
                    <td className="px-3 py-4 text-right font-semibold">
                      {formatRupiah(p.totalPendapatan, { compact: true })}
                    </td>
                    <td className="px-3 py-4 text-center">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void handleDeleteProduct(p.productId)}
                        disabled={isDeleting === p.productId}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        {isDeleting === p.productId ? "..." : <Trash2 className="h-4 w-4" />}
                      </Button>
                    </td>
                  </tr>
                ))}
                {!isLoadingProducts && filtered.length === 0 ? (
                  <tr>
                    <td
                      className="px-5 py-10 text-center text-sm text-muted-foreground"
                      colSpan={9}
                    >
                      Belum ada data produk.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border/60 bg-muted/30 px-5 py-3 text-xs text-muted-foreground">
            <span>
              Menampilkan {filtered.length} dari {products.length} produk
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
                2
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
