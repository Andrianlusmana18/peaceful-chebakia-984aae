import { supabase } from "@/lib/supabase";
import type { Customer } from "@/types";

export async function getCustomers(): Promise<Customer[]> {
  const { data: usersData, error: usersError } = await supabase
    .from("users")
    .select("*")
    .order("created_at", { ascending: false });

  if (usersError) {
    console.error("Error fetching users:", usersError);
    throw new Error(usersError.message);
  }

  const { data: ordersData, error: ordersError } = await supabase
    .from("orders")
    .select("user_id, total")
    .ilike("status", "%selesai%");

  if (ordersError) {
    console.error("Error fetching orders for customers stats:", ordersError);
    throw new Error(ordersError.message);
  }

  const userStats = new Map<string, { totalPesanan: number; totalBelanja: number }>();
  
  if (ordersData) {
    ordersData.forEach(order => {
      const uid = order.user_id;
      if (!userStats.has(uid)) {
        userStats.set(uid, { totalPesanan: 0, totalBelanja: 0 });
      }
      const stats = userStats.get(uid)!;
      stats.totalPesanan += 1;
      stats.totalBelanja += Number(order.total || 0);
    });
  }

  const customers: Customer[] = (usersData || []).map(user => {
    const stats = userStats.get(user.id) || { totalPesanan: 0, totalBelanja: 0 };
    const addressParts = [
      user.alamat_lengkap,
      user.kelurahan,
      user.kecamatan,
      user.kota,
      user.provinsi,
      user.kode_pos
    ].filter(part => part && part.toString().trim() !== "");

    const fullAddress = addressParts.length > 0 ? addressParts.join(", ") : "-";

    return {
      id: user.id,
      namaLengkap: user.nama_lengkap || user.name || "Pelanggan Tanpa Nama",
      nomorHP: user.nomor_hp || "-",
      email: user.email || "-",
      alamatLengkap: fullAddress,
      avatarUrl: user.avatar_url,
      totalPesanan: stats.totalPesanan,
      totalBelanja: stats.totalBelanja,
      createdAt: user.created_at,
    };
  });

  return customers;
}
