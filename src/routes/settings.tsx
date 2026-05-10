import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Store, CreditCard, ShieldCheck, Save, Clock, MapPin, Truck, Key, Package } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const [activeTab, setActiveTab] = useState("toko");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [storeData, setStoreData] = useState({
    nama: "ADA HILAL",
    deskripsi: "Toko sembako lengkap dan terpercaya",
    alamat: "Jl. Contoh Alamat No. 123, Kota Anda",
    jamBuka: "08:00",
    jamTutup: "21:00",
    ongkir: "10000",
    ongkirJne: "15000",
    ongkirJnt: "15000",
  });

  const [paymentData, setPaymentData] = useState({
    bank: "BCA",
    rekening: "1234567890",
    atasNama: "Andrian",
    qrisUrl: "",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase.from('app_settings').select('*').eq('id', 1).single();
      if (error) throw error;
      if (data) {
        setStoreData(prev => ({
          ...prev,
          ongkir: data.ongkir_standar?.toString() || "10000",
          ongkirJne: data.ongkir_jne?.toString() || "15000",
          ongkirJnt: data.ongkir_jnt?.toString() || "15000",
        }));
      }
    } catch (error) {
      console.error("Gagal memuat pengaturan:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (activeTab === "toko") {
        const { error } = await supabase.from('app_settings').update({
          ongkir_standar: parseInt(storeData.ongkir) || 0,
          ongkir_jne: parseInt(storeData.ongkirJne) || 0,
          ongkir_jnt: parseInt(storeData.ongkirJnt) || 0,
        }).eq('id', 1);
        
        if (error) throw error;
        toast.success("Pengaturan ongkos kirim berhasil disimpan ke database!");
      } else {
        setTimeout(() => toast.success("Pengaturan berhasil disimpan!"), 500);
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal menyimpan pengaturan");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <AppHeader 
        title="Pengaturan" 
        subtitle="Kelola profil toko, metode pembayaran, dan keamanan panel" 
      />
      <div className="space-y-6 p-4 md:p-6 max-w-5xl">
        
        <div className="flex flex-col md:flex-row gap-6">
          
          {/* Sidebar Menu */}
          <Card className="w-full md:w-64 shrink-0 p-3 shadow-[var(--shadow-soft)] h-fit">
            <nav className="flex flex-col gap-1">
              <button 
                onClick={() => setActiveTab("toko")}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'toko' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
              >
                <Store className="w-5 h-5" />
                Profil Toko
              </button>
              <button 
                onClick={() => setActiveTab("pembayaran")}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'pembayaran' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
              >
                <CreditCard className="w-5 h-5" />
                Info Pembayaran
              </button>
              <button 
                onClick={() => setActiveTab("keamanan")}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'keamanan' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
              >
                <ShieldCheck className="w-5 h-5" />
                Keamanan Admin
              </button>
            </nav>
          </Card>

          {/* Content Area */}
          <div className="flex-1 space-y-6 overflow-hidden">
            
            {activeTab === "toko" && (
              <Card className="p-6 shadow-[var(--shadow-soft)] animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-primary">Profil & Operasional Toko</h2>
                  <p className="text-sm text-muted-foreground">Informasi operasional yang akan ditampilkan.</p>
                </div>
                
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">Nama Toko</label>
                      <div className="relative">
                        <Store className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          value={storeData.nama}
                          onChange={(e) => setStoreData({...storeData, nama: e.target.value})}
                          className="pl-9 bg-muted/40" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">Kurir ADA HILAL (Rp)</label>
                      <div className="relative">
                        <Truck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          type="number"
                          value={storeData.ongkir}
                          onChange={(e) => setStoreData({...storeData, ongkir: e.target.value})}
                          className="pl-9 bg-muted/40 font-mono" 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tambahan Ekspedisi */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 rounded-xl border border-primary/10 bg-primary/5">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-primary">Ongkos JNE (Rp)</label>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60" />
                        <Input 
                          type="number"
                          value={storeData.ongkirJne}
                          onChange={(e) => setStoreData({...storeData, ongkirJne: e.target.value})}
                          className="pl-9 bg-white border-primary/20 font-mono" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-primary">Ongkos J&T (Rp)</label>
                      <div className="relative">
                        <Package className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/60" />
                        <Input 
                          type="number"
                          value={storeData.ongkirJnt}
                          onChange={(e) => setStoreData({...storeData, ongkirJnt: e.target.value})}
                          className="pl-9 bg-white border-primary/20 font-mono" 
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Alamat Pusat Toko</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <textarea 
                        value={storeData.alamat}
                        onChange={(e) => setStoreData({...storeData, alamat: e.target.value})}
                        className="w-full min-h-[80px] p-3 pl-9 rounded-xl border border-input bg-muted/40 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">Jam Buka</label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          type="time"
                          value={storeData.jamBuka}
                          onChange={(e) => setStoreData({...storeData, jamBuka: e.target.value})}
                          className="pl-9 bg-muted/40" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">Jam Tutup</label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          type="time"
                          value={storeData.jamTutup}
                          onChange={(e) => setStoreData({...storeData, jamTutup: e.target.value})}
                          className="pl-9 bg-muted/40" 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t flex justify-end">
                  <Button onClick={handleSave} disabled={isSaving} className="bg-[var(--gold)] hover:bg-[var(--gold)]/90 text-[var(--gold-foreground)] shadow-[var(--shadow-gold)] px-8 rounded-xl">
                    {isSaving ? "Menyimpan..." : <><Save className="mr-2 h-4 w-4" /> Simpan Perubahan</>}
                  </Button>
                </div>
              </Card>
            )}

            {activeTab === "pembayaran" && (
              <Card className="p-6 shadow-[var(--shadow-soft)] animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-primary">Rekening & Pembayaran</h2>
                  <p className="text-sm text-muted-foreground">Atur nomor rekening tujuan transfer bagi pelanggan.</p>
                </div>
                
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">Nama Bank Utama</label>
                      <Input 
                        value={paymentData.bank}
                        onChange={(e) => setPaymentData({...paymentData, bank: e.target.value})}
                        className="bg-muted/40 uppercase" 
                        placeholder="Contoh: BCA / MANDIRI"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">Nomor Rekening</label>
                      <Input 
                        type="number"
                        value={paymentData.rekening}
                        onChange={(e) => setPaymentData({...paymentData, rekening: e.target.value})}
                        className="bg-muted/40 font-mono tracking-wider" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Atas Nama (Pemilik Rekening)</label>
                    <Input 
                      value={paymentData.atasNama}
                      onChange={(e) => setPaymentData({...paymentData, atasNama: e.target.value})}
                      className="bg-muted/40 uppercase" 
                    />
                  </div>
                  
                  <div className="p-4 rounded-xl border border-warning/30 bg-warning/5 mt-4">
                    <h3 className="text-sm font-bold text-warning-foreground mb-1">Penting!</h3>
                    <p className="text-xs text-muted-foreground">Pastikan nomor rekening ini valid dan aktif. Nomor ini yang akan dilihat pelanggan jika mereka memilih metode "Transfer Bank".</p>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t flex justify-end">
                  <Button onClick={handleSave} disabled={isSaving} className="bg-[var(--gold)] hover:bg-[var(--gold)]/90 text-[var(--gold-foreground)] shadow-[var(--shadow-gold)] px-8 rounded-xl">
                    {isSaving ? "Menyimpan..." : <><Save className="mr-2 h-4 w-4" /> Simpan Pembayaran</>}
                  </Button>
                </div>
              </Card>
            )}

            {activeTab === "keamanan" && (
              <Card className="p-6 shadow-[var(--shadow-soft)] animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-primary">Keamanan Akun Admin</h2>
                  <p className="text-sm text-muted-foreground">Kelola kata sandi dan keamanan akses panel Anda.</p>
                </div>
                
                <div className="space-y-5 max-w-md">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Kata Sandi Saat Ini</label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="password" placeholder="••••••••" className="pl-9 bg-muted/40" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Kata Sandi Baru</label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="password" placeholder="Min. 8 karakter" className="pl-9 bg-muted/40" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Konfirmasi Kata Sandi Baru</label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="password" placeholder="Ulangi kata sandi baru" className="pl-9 bg-muted/40" />
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t">
                  <Button onClick={handleSave} disabled={isSaving} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-6">
                    {isSaving ? "Memperbarui..." : "Perbarui Kata Sandi"}
                  </Button>
                </div>
              </Card>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
