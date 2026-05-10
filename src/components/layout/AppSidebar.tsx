import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Boxes,
  MessageCircle,
  Users,
  Bell,
  Settings,
  LogOut,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard, exact: true },
  { title: "Manajemen Produk", url: "/products", icon: Package },
  { title: "Pesanan Masuk", url: "/orders", icon: ShoppingCart },
  { title: "Laporan", url: "/reports", icon: BarChart3 },
  { title: "Stok", url: "/inventory", icon: Boxes },
  { title: "Chat", url: "/chat", icon: MessageCircle },
  { title: "Pelanggan", url: "/customers", icon: Users },
  { title: "Pengaturan", url: "/settings", icon: Settings },
  { title: "Notifikasi", url: "/notifications", icon: Bell },
];

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (url: string, exact?: boolean) =>
    exact ? pathname === url : pathname === url || pathname.startsWith(url + "/");

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="bg-sidebar text-sidebar-foreground border-b border-sidebar-border/50 py-4">
        <Link to="/" className="flex items-center gap-3 px-2 group">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-accent/80 font-bold text-accent-foreground shadow-lg shadow-accent/50 group-hover:shadow-accent/70 transition-shadow">
            AH
          </div>
          <div className="grid leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-bold tracking-wider text-sidebar-foreground">ADA HILAL</span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-sidebar-foreground/70">
              Toko Sembako
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="bg-sidebar">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = isActive(item.url, item.exact);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className={`h-10 rounded-lg text-sidebar-foreground/80 transition-all duration-200 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground data-[active=true]:bg-accent data-[active=true]:text-accent-foreground data-[active=true]:shadow-lg data-[active=true]:shadow-accent/50 data-[active=true]:font-semibold`}
                    >
                      <Link to={item.url}>
                        <item.icon className="h-[18px] w-[18px]" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="bg-sidebar border-t border-sidebar-border/50">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="h-10 rounded-lg text-sidebar-foreground/80 hover:bg-destructive/20 hover:text-destructive transition-all duration-200">
              <LogOut className="h-[18px] w-[18px]" />
              <span>Keluar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
