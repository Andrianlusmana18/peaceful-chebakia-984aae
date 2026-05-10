import { supabase } from "@/lib/supabase";
import type { Order, StatusPesanan, StatusPembayaran, MetodePembayaran } from "@/types";

export async function getOrders(): Promise<Order[]> {
  // 1. Ambil orders
  const { data: ordersData, error: ordersError } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (ordersError) {
    throw new Error(ordersError.message);
  }

  if (!ordersData || ordersData.length === 0) return [];

  const orderIds = ordersData.map((o: any) => o.id);

  // 1b. Ambil order_items secara terpisah
  const { data: itemsData, error: itemsError } = await supabase
    .from("order_items")
    .select("*")
    .in("order_id", orderIds);

  const itemsMap = new Map();
  if (!itemsError && itemsData) {
    itemsData.forEach((item: any) => {
      const oid = item.order_id;
      if (!itemsMap.has(oid)) itemsMap.set(oid, []);
      itemsMap.get(oid).push(item);
    });
  }

  // 2. Ambil data users secara terpisah untuk menghindari error foreign key
  const uniqueUserIds = Array.from(new Set(ordersData.map((o: any) => o.user_id)));
  let usersMap = new Map();
  
  if (uniqueUserIds.length > 0) {
    const { data: usersData, error: usersError } = await supabase
      .from("users")
      .select("id, name, nomor_hp, email, alamat_lengkap, kecamatan, kelurahan, kode_pos")
      .in("id", uniqueUserIds);
      
    if (!usersError && usersData) {
      usersData.forEach((u: any) => usersMap.set(u.id, u));
    }
  }

  return ordersData.map((raw: any) => {
    let statusPesanan: StatusPesanan = "diterima";
    const rawStatus = raw.status?.toLowerCase() || "";
    if (rawStatus.includes("diproses")) statusPesanan = "diproses";
    else if (rawStatus.includes("dikirim")) statusPesanan = "dikirim";
    else if (rawStatus.includes("selesai")) statusPesanan = "selesai";
    else if (rawStatus.includes("batal")) statusPesanan = "dibatalkan";

    let statusPembayaran: StatusPembayaran = "pending";
    const rawPayment = raw.payment_method?.toLowerCase() || "";
    const isCod = rawPayment.includes("cod") || rawPayment.includes("tempat");
    const paymentMethod: MetodePembayaran = isCod ? "cod" : "transfer";
    
    if (isCod) {
      statusPembayaran = statusPesanan === "selesai" ? "lunas" : "pending";
    } else {
      statusPembayaran = rawStatus.includes("menunggu") ? "pending" : "lunas";
    }

    const userData = usersMap.get(raw.user_id);

    const orderItems = itemsMap.get(raw.id) || [];

    return {
      orderId: raw.id ?? "",
      invoiceNumber: raw.invoice_number ?? "",
      userId: raw.user_id ?? "",
      items: orderItems.map((item: any) => ({
        productId: item.product_id,
        nama: item.product_name,
        merek: "",
        imageUrl: item.product_image,
        harga: Number(item.product_price),
        qty: Number(item.quantity),
        subtotal: Number(item.subtotal),
      })),
      pembeli: {
        namaLengkap: userData?.name ?? "Pelanggan",
        nomorHP: userData?.nomor_hp ?? "-",
        email: userData?.email ?? "-",
        alamatLengkap: raw.shipping_address || userData?.alamat_lengkap || "-",
        kecamatan: userData?.kecamatan ?? "-",
        kelurahan: userData?.kelurahan ?? "-",
        kodePos: userData?.kode_pos ?? "-",
      },
      metodePembayaran: paymentMethod,
      bankTujuan: undefined,
      statusPembayaran,
      statusPesanan,
      subtotal: Number(raw.subtotal),
      ongkosKirim: Number(raw.shipping_fee),
      diskon: 0,
      total: Number(raw.total),
      createdAt: raw.created_at ?? new Date().toISOString(),
      updatedAt: raw.created_at ?? new Date().toISOString(),
    };
  });
}

export async function updateOrderStatus(orderId: string, newStatus: string): Promise<void> {
  const { error } = await supabase
    .from("orders")
    .update({ status: newStatus })
    .eq("id", orderId);

  if (error) {
    throw new Error(error.message);
  }
}
