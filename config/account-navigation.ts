export type AccountNavItem = {
  label: string;
  href: string;
  id: "home" | "account" | "history" | "reviews" | "logout";
};

export const accountSidebarNav: AccountNavItem[] = [
  { id: "home", label: "Back to Home", href: "/" },
  { id: "account", label: "Account", href: "/users" },
  { id: "history", label: "Order History", href: "/history" },
  { id: "reviews", label: "Ratings & Reviews", href: "/reviews" },
  { id: "logout", label: "Logout", href: "#" },
];
