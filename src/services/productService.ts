import { supabase } from "@/lib/supabase";
import type { Product } from "@/types";

export interface ProductPayload {
  nama: string;
  merek: string;
  kategori: Product["kategori"];
  deskripsi: string;
  hargaJual: number;
  hargaModal: number;
  satuan: Product["satuan"];
  stok: number;
  minStok: number;
  beratGram: number;
  imageUrls: string[];
  imagePrimary: number;
}

function mapSupabaseToProduct(row: any): Product {
  let categoryName = "Lainnya";
  if (row.categories && typeof row.categories === "object") {
    categoryName = row.categories.name || "Lainnya";
  }

  return {
    productId: row.id ?? "",
    nama: row.name ?? "",
    merek: row.merek ?? "", 
    kategori: categoryName as any,
    deskripsi: row.deskripsi ?? "",
    tags: [],
    hargaJual: Number(row.price ?? 0),
    hargaModal: 0,
    satuan: (row.satuan ?? "Pcs") as any,
    stok: Number(row.stock ?? 0),
    minStok: 0,
    beratGram: 0,
    imageUrls: row.imageUrl ? [row.imageUrl] : [],
    imagePrimary: 0,
    isActive: Boolean(row.isActive ?? true),
    isUnggulan: Boolean(row.isUnggulan ?? false),
    isNew: false,
    totalTerjual: 0,
    totalPendapatan: 0,
    createdAt: row.created_at ?? new Date().toISOString(),
    updatedAt: row.created_at ?? new Date().toISOString(),
  };
}

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(name)")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching products from Supabase:", error);
    throw new Error(error.message);
  }

  // Fetch completed orders' items to calculate revenue
  const { data: orderData } = await supabase
    .from("orders")
    .select("id, status")
    .ilike("status", "%selesai%"); 

  let productRevenueMap = new Map<string, number>();
  let productSoldMap = new Map<string, number>();
  
  if (orderData && orderData.length > 0) {
    const orderIds = orderData.map((o: any) => o.id);
    // Note: If orderIds is very large, this 'in' query might fail. But for MVP it's perfectly fine.
    const { data: itemsData } = await supabase
      .from("order_items")
      .select("product_id, quantity, subtotal")
      .in("order_id", orderIds);

    if (itemsData) {
      itemsData.forEach((item: any) => {
        const pid = item.product_id;
        const subtotal = Number(item.subtotal || 0);
        const qty = Number(item.quantity || 0);
        productRevenueMap.set(pid, (productRevenueMap.get(pid) || 0) + subtotal);
        productSoldMap.set(pid, (productSoldMap.get(pid) || 0) + qty);
      });
    }
  }

  return (data || []).map((row: any) => {
    const p = mapSupabaseToProduct(row);
    p.totalPendapatan = productRevenueMap.get(p.productId) || 0;
    p.totalTerjual = productSoldMap.get(p.productId) || 0;
    return p;
  });
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  let category_id = null;
  if (payload.kategori) {
    const { data: catData } = await supabase
      .from("categories")
      .select("id")
      .eq("name", payload.kategori)
      .maybeSingle();

    if (catData) {
      category_id = catData.id;
    } else {
      const { data: newCat } = await supabase
        .from("categories")
        .insert([{ name: payload.kategori }])
        .select()
        .single();
      if (newCat) category_id = newCat.id;
    }
  }

  const insertData = {
    name: payload.nama,
    price: payload.hargaJual,
    stock: payload.stok,
    satuan: payload.satuan,
    deskripsi: payload.deskripsi,
    imageUrl: payload.imageUrls[payload.imagePrimary] || payload.imageUrls[0] || "",
    isUnggulan: false,
    isActive: true,
    category_id: category_id,
  };

  const { data, error } = await supabase
    .from("products")
    .insert([insertData])
    .select("*, categories(name)")
    .single();

  if (error) {
    console.error("Error creating product in Supabase:", error);
    throw new Error(error.message);
  }

  return mapSupabaseToProduct(data);
}

export async function deleteProduct(productId: string): Promise<void> {
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId);

  if (error) {
    console.error("Error deleting product from Supabase:", error);
    throw new Error(error.message);
  }
}

export async function updateProductStock(productId: string, newStock: number): Promise<void> {
  const { error } = await supabase
    .from("products")
    .update({ stock: newStock })
    .eq("id", productId);

  if (error) {
    console.error("Error updating product stock in Supabase:", error);
    throw new Error(error.message);
  }
}
