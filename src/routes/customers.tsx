import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCustomers } from "@/services/customerService";
import type { Customer } from "@/types";
import { formatRupiah } from "@/lib/format";
import { Users, Search, MessageCircle, Trophy, RefreshCw, MapPin } from "lucide-react";

export const Route = createFileRoute("/customers")({
  component: CustomersPage,
});

function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [q, setQ] = useState("");

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      const data = await getCustomers();
      data.sort((a, b) => b.totalBelanja - a.totalBelanja);
      setCustomers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter(c => 
    c.namaLengkap.toLowerCase().includes(q.toLowerCase()) || 
    c.nomorHP.includes(q) ||
    c.email.toLowerCase().includes(q.toLowerCase())
  );

  const formatPhoneNumberForWA = (phone: string) => {
    let cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.startsWith("0")) {
      cleanPhone = "62" + cleanPhone.substring(1);
    }
    return cleanPhone;
  };

  const handleWhatsApp = (phone: string, name: string) => {
    const waNumber = formatPhoneNumberForWA(phone);
    if (!waNumber) return;
    const message = encodeURIComponent(`Halo ${name}, kami dari ADA HILAL ingin...`);
    window.open(`https://wa.me/${waNumber}?text=${message}`, "_blank");
  };

  if (isLoading && customers.length === 0) {
    return (
      <>
        <AppHeader title="Data Pelanggan" subtitle="Memuat data..." />
        <div className="flex h-[50vh] items-center justify-center">
          <div className="text-muted-foreground flex flex-col items-center gap-2">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span>Memuat data pelanggan...</span>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AppHeader 
        title="Data Pelanggan" 
        subtitle="Kelola basis data pelanggan dan lihat performa belanja mereka" 
      />
      <div className="space-y-6 p-4 md:p-6">

        {/* Search and Highlight */}
        <Card className="flex flex-col gap-3 p-4 shadow-[var(--shadow-soft)] md:flex-row md:items-center md:p-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari pelanggan berdasarkan nama, email, atau nomor HP..."
              className="h-11 rounded-xl pl-9 bg-muted/40 border-transparent"
            />
          </div>
          <Button onClick={fetchCustomers} variant="outline" className="h-11 rounded-xl">
            <RefreshCw className={`mr-1.5 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} /> Muat Ulang
          </Button>
        </Card>

        {/* Table */}
        <Card className="overflow-hidden p-0 shadow-[var(--shadow-soft)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-4 font-medium w-16">Profil</th>
                  <th className="px-3 py-4 font-medium">Informasi Pelanggan</th>
                  <th className="px-3 py-4 font-medium">Kontak & Alamat</th>
                  <th className="px-3 py-4 font-medium text-right">Total Pesanan</th>
                  <th className="px-5 py-4 font-medium text-right">Total Belanja</th>
                  <th className="px-5 py-4 font-medium text-center w-20">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredCustomers.map((c, idx) => {
                  const isTopSpender = idx < 3 && c.totalBelanja > 0 && q === "";

                  return (
                    <tr key={c.id} className={`group ${isTopSpender ? 'bg-[var(--gold)]/5 hover:bg-[var(--gold)]/10' : 'hover:bg-muted/30'}`}>
                      <td className="px-5 py-4">
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full overflow-hidden bg-gradient-to-br from-primary/10 to-[var(--gold)]/20 text-xs font-bold text-primary border-2 border-white shadow-sm">
                          {c.avatarUrl ? (
                            <img src={c.avatarUrl} alt={c.namaLengkap} className="h-full w-full object-cover" />
                          ) : (
                            c.namaLengkap.slice(0, 2).toUpperCase()
                          )}
                          {isTopSpender && (
                            <div className="absolute -bottom-1 -right-1 bg-[var(--gold)] text-[var(--gold-foreground)] rounded-full p-0.5 border-2 border-white">
                              <Trophy className="h-3 w-3" />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="truncate font-semibold text-primary text-sm">{c.namaLengkap}</span>
                            {isTopSpender && (
                              <span className="bg-[var(--gold)]/20 text-[var(--gold)] text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                                Top {idx + 1}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-muted-foreground">{c.email}</div>
                          <div className="text-[10px] text-muted-foreground mt-1">Bergabung: {new Date(c.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                        </div>
                      </td>
                      <td className="px-3 py-4">
                        <div className="flex flex-col gap-1 text-[11px]">
                          <div className="font-medium">{c.nomorHP}</div>
                          <div className="flex items-start gap-1.5 text-muted-foreground max-w-[280px]">
                            <MapPin className="h-3 w-3 shrink-0 mt-0.5 text-primary/60" />
                            <span className="line-clamp-2 leading-tight" title={c.alamatLengkap}>{c.alamatLengkap}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 text-right">
                        <span className="inline-flex items-center justify-center bg-muted/50 px-2.5 py-1 rounded-full text-xs font-semibold">
                          {c.totalPesanan}x
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className={`font-bold ${isTopSpender ? 'text-[var(--gold)]' : 'text-primary'}`}>
                          {formatRupiah(c.totalBelanja)}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <Button 
                          onClick={() => handleWhatsApp(c.nomorHP, c.namaLengkap)}
                          variant="ghost" 
                          size="icon" 
                          className="h-9 w-9 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-full transition-colors"
                          title="Hubungi via WhatsApp"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center text-sm text-muted-foreground">
                      <div className="flex flex-col items-center gap-3">
                        <Users className="w-12 h-12 opacity-20" />
                        <p>Tidak ada pelanggan yang ditemukan.</p>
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
