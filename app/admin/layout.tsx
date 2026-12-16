import Link from "next/link";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/menu", label: "Menu" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/users", label: "Users" },
] as const;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1">
      <aside className="flex w-56 flex-col gap-1 border-r border-border bg-sidebar p-4 text-sidebar-foreground">
        <p className="mb-4 font-heading text-lg font-extrabold uppercase tracking-wide">
          Think<span className="text-primary">Food</span>
        </p>
        <nav className="flex flex-col gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex flex-1 flex-col p-6">{children}</main>
    </div>
  );
}
