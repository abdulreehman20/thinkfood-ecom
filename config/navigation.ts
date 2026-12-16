export type NavItem = {
  label: string;
  href: string;
};

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const footerWebsiteLinks: NavItem[] = [
  ...mainNav,
  { label: "Reviews", href: "/reviews" },
];

export const footerLegalLinks: NavItem[] = [
  { label: "FAQs", href: "/faqs" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export const accountNav: NavItem[] = [{ label: "Orders", href: "/history" }];
