export type AdminNavItem = {
  id:
    | "dashboard"
    | "orders"
    | "products"
    | "users"
    | "delivery"
    | "contact"
    | "settings";
  label: string;
  href: string;
};

export const adminNav: AdminNavItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/admin/dashboard" },
  { id: "orders", label: "Orders", href: "/admin/orders" },
  { id: "products", label: "Products", href: "/admin/products" },
  { id: "delivery", label: "Delivery", href: "/admin/delivery" },
  { id: "contact", label: "Contact", href: "/admin/contact" },
  { id: "users", label: "Users", href: "/admin/users" },
  { id: "settings", label: "Settings", href: "/admin/settings" },
];

export const adminUser = {
  name: "Demo Admin",
  email: "admin@thinkfood.pk",
} as const;
