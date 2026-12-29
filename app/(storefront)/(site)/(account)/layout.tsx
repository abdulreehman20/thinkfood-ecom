import { Suspense } from "react";
import { AccountSidebar } from "@/components/storefront";
import { requireUserOrRedirect } from "@/lib/auth";

function AccountSidebarFallback() {
  return (
    <>
      <aside className="hidden w-56 shrink-0 border-r border-border pr-6 lg:block" />
      <div className="mb-4 h-10 w-full rounded-lg bg-muted lg:hidden" />
    </>
  );
}

async function AccountGate({ children }: { children: React.ReactNode }) {
  await requireUserOrRedirect();
  return children;
}

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:gap-10 lg:px-8 lg:py-12">
      <Suspense fallback={<AccountSidebarFallback />}>
        <AccountSidebar />
      </Suspense>
      <div className="min-w-0 flex-1">
        <Suspense fallback={null}>
          <AccountGate>{children}</AccountGate>
        </Suspense>
      </div>
    </div>
  );
}
