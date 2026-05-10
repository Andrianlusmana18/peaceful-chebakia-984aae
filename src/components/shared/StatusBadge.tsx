import type { StatusPesanan, StatusPembayaran } from "@/types";
import { cn } from "@/lib/utils";

const statusPesananStyles: Record<StatusPesanan, string> = {
  diterima: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  diproses: "bg-[var(--gold)]/15 text-[var(--gold-foreground)]",
  dikirim: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  selesai: "bg-success/10 text-success",
  dibatalkan: "bg-destructive/10 text-destructive",
};

const statusPembayaranStyles: Record<StatusPembayaran, string> = {
  pending: "bg-warning/15 text-warning-foreground",
  lunas: "bg-success/10 text-success",
  gagal: "bg-destructive/10 text-destructive",
};

const labels: Record<string, string> = {
  diterima: "Baru",
  diproses: "Diproses",
  dikirim: "Dikirim",
  selesai: "Selesai",
  dibatalkan: "Batal",
  pending: "Pending",
  lunas: "Lunas",
  gagal: "Gagal",
};

export function StatusBadge({
  status,
  type = "pesanan",
}: {
  status: StatusPesanan | StatusPembayaran;
  type?: "pesanan" | "pembayaran";
}) {
  const cls =
    type === "pesanan"
      ? statusPesananStyles[status as StatusPesanan]
      : statusPembayaranStyles[status as StatusPembayaran];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", cls)}>
      {labels[status] ?? status}
    </span>
  );
}
