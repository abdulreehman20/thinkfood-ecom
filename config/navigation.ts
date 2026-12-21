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
  // { label: "Reviews", href: "/reviews" },
];

export const footerLegalLinks: NavItem[] = [
  { label: "FAQs", href: "/faqs" },
  { label: "Privacy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms-conditions" },
];

export const accountNav: NavItem[] = [{ label: "Orders", href: "/history" }];
