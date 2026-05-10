import { AppHeader } from "@/components/layout/AppHeader";
import { Card } from "@/components/ui/card";
import { Construction } from "lucide-react";

export function StubPage({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <>
      <AppHeader title={title} subtitle={subtitle} />
      <div className="p-4 md:p-6">
        <Card className="flex flex-col items-center justify-center gap-3 p-12 text-center shadow-[var(--shadow-soft)]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold)]/15 text-[var(--gold-foreground)]">
            <Construction className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-semibold">Modul {title}</h2>
          <p className="max-w-md text-sm text-muted-foreground">
            Halaman ini akan segera tersedia. Modul utama (Dashboard, Produk, Pesanan) sudah aktif.
          </p>
        </Card>
      </div>
    </>
  );
}
