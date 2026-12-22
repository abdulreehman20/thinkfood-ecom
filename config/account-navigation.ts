export type AccountNavItem = {
  label: string;
  href: string;
  id: "home" | "account" | "history" | "logout";
};

export const accountSidebarNav: AccountNavItem[] = [
  { id: "home", label: "Back", href: "/" },
  { id: "account", label: "Account", href: "/users" },
  { id: "history", label: "Order History", href: "/history" },
  { id: "logout", label: "Logout", href: "#" },
];
