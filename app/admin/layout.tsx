import { Suspense } from "react";
import { AdminHeader, AdminSidebar } from "@/components/admin";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toast";
import { requireAdminOrRedirect } from "@/lib/auth";

function AdminSidebarFallback() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-brand-black md:block" />
  );
}

function AdminLayoutFallback() {
  return (
    <div className="flex min-h-svh">
      <AdminSidebarFallback />
      <div className="flex flex-1 flex-col bg-muted/30" />
    </div>
  );
}

async function AdminLayoutShell({ children }: { children: React.ReactNode }) {
  await requireAdminOrRedirect();

  return (
    <Toaster>
      <SidebarProvider
        className="min-h-svh"
        style={
          {
            "--sidebar": "oklch(0.15 0 0)",
            "--sidebar-foreground": "oklch(1 0 0)",
            "--sidebar-primary": "oklch(0.917 0.192 101.4)",
            "--sidebar-primary-foreground": "oklch(0.15 0 0)",
            "--sidebar-accent": "oklch(0.25 0 0)",
            "--sidebar-accent-foreground": "oklch(1 0 0)",
            "--sidebar-border": "oklch(1 0 0 / 12%)",
            "--sidebar-ring": "oklch(0.917 0.192 101.4)",
          } as React.CSSProperties
        }
      >
        <Suspense fallback={<AdminSidebarFallback />}>
          <AdminSidebar />
        </Suspense>
        <SidebarInset className="min-w-0 overflow-x-hidden bg-muted/30">
          <AdminHeader />
          <div className="flex min-w-0 flex-1 flex-col gap-6 overflow-x-hidden p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </Toaster>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLayoutFallback />}>
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </Suspense>
  );
}
