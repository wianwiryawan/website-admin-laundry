// This give every dashboard page a sidebar and header. The sidebar is collapsible and the header contains a trigger to toggle the sidebar.
import { AppSidebar } from "@/app/ui/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/app/ui/sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="p-4 print:hidden"><SidebarTrigger /></header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}