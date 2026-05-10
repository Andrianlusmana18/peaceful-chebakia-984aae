import { Bell, Search, Settings } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function AppHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/50 bg-background/95 backdrop-blur-xl px-3 md:px-6 shadow-sm">
      <SidebarTrigger className="h-9 w-9" />
      <div className="flex-1 min-w-0">
        <h1 className="truncate text-base md:text-lg font-bold text-foreground">{title}</h1>
        {subtitle && <p className="truncate text-xs text-muted-foreground hidden sm:block">{subtitle}</p>}
      </div>

      <div className="hidden lg:block flex-shrink-0">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Cari produk, pesanan…" className="h-10 rounded-lg pl-9 pr-3 bg-muted/50 border-muted hover:bg-muted focus-visible:bg-background focus-visible:ring-2 text-sm" />
        </div>
      </div>

      <Button variant="ghost" size="icon" className="relative rounded-lg h-9 w-9 hover:bg-accent/20">
        <Bell className="h-5 w-5 text-foreground" />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-background animate-pulse" />
      </Button>
      <Button variant="ghost" size="icon" className="rounded-lg h-9 w-9 hover:bg-accent/20 hidden sm:inline-flex">
        <Settings className="h-5 w-5 text-foreground" />
      </Button>

      <div className="flex items-center gap-2 md:gap-3 rounded-lg pl-2 border-l border-border/50">
        <Avatar className="h-8 w-8 md:h-9 md:w-9 ring-2 ring-accent/30 flex-shrink-0">
          <AvatarFallback className="bg-gradient-to-br from-accent to-accent/70 text-accent-foreground text-xs font-bold">AH</AvatarFallback>
        </Avatar>
        <div className="hidden text-right md:block text-sm">
          <div className="font-semibold leading-tight text-foreground">Muhammad Hilal</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Super Admin</div>
        </div>
      </div>
    </header>
  );
}
