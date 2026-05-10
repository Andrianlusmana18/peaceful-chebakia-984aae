export type KategoriProduk = "Sembako" | "Minuman" | "Makanan" | "Bumbu" | "Kebersihan" | "Lainnya";
export type SatuanProduk = "Pcs" | "Kg" | "Liter" | "Pack" | "Botol" | "Sachet";

export interface Product {
  productId: string;
  nama: string;
  merek: string;
  kategori: KategoriProduk;
  deskripsi: string;
  tags: string[];
  hargaJual: number;
  hargaModal: number;
  satuan: SatuanProduk;
  stok: number;
  minStok: number;
  beratGram: number;
  imageUrls: string[];
  imagePrimary: number;
  isActive: boolean;
  isUnggulan: boolean;
  isNew: boolean;
  totalTerjual: number;
  totalPendapatan: number;
  createdAt: string;
  updatedAt: string;
}

export type StatusPesanan = "diterima" | "diproses" | "dikirim" | "selesai" | "dibatalkan";
export type StatusPembayaran = "pending" | "lunas" | "gagal";
export type MetodePembayaran = "transfer" | "qris" | "cod";

export interface OrderItem {
  productId: string;
  nama: string;
  merek: string;
  imageUrl?: string;
  harga: number;
  qty: number;
  subtotal: number;
}

export interface Order {
  orderId: string;
  invoiceNumber?: string;
  userId: string;
  items: OrderItem[];
  pembeli: {
    namaLengkap: string;
    nomorHP: string;
    email: string;
    alamatLengkap: string;
    kecamatan: string;
    kelurahan: string;
    kodePos: string;
  };
  metodePembayaran: MetodePembayaran;
  bankTujuan?: string;
  statusPembayaran: StatusPembayaran;
  statusPesanan: StatusPesanan;
  subtotal: number;
  ongkosKirim: number;
  diskon: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  namaLengkap: string;
  nomorHP: string;
  email: string;
  alamatLengkap: string;
  avatarUrl?: string;
  totalPesanan: number;
  totalBelanja: number;
  createdAt: string;
}
