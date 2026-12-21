import { Sidebar } from "@/shared/layout/Sidebar";
import { SidebarProvider } from "@/shared/layout/SidebarContext";
import { BackToCatalog } from "@/shared/layout/BackToCatalog";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="tui-flex tui-min-h-screen" style={{ "--app-header-h": "4.75rem" } as React.CSSProperties}>
        <Sidebar />
        <div className="tui-flex-1 tui-min-w-0 tui-flex tui-flex-col">{children}</div>
      </div>
      <BackToCatalog />
    </SidebarProvider>
  );
}
