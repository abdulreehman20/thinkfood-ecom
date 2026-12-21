export const siteConfig = {
  name: "ThinkFood",
  tagline: "Bold late-night Chinese street food",
  description:
    "ThinkFood serves fire-kissed noodles, crispy bites, and chef specials made for late nights and loud tables.",
  phone: "03111111111",
  phoneHref: "tel:03111111111",
  whatsappHref: "https://wa.me/923111111111",
  email: "hello@thinkfood.pk",
  emailHref: "mailto:hello@thinkfood.pk",
  address: "Shop 12, Food Street, Karachi",
  city: "Karachi, Pakistan",
  website: "https://thinkfood.pk",
  hours: [
    { label: "Mon – Thu", value: "12:00 PM – 12:00 AM" },
    { label: "Fri – Sun", value: "12:00 PM – 2:00 AM" },
  ],
  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
  },
  maps: {
    openUrl: "https://maps.app.goo.gl/RrkkZyKWBmnZEyrA7",
    embedUrl:
      "https://maps.google.com/maps?q=Think+Foods+for/@24.9219961,67.0223894&z=17&output=embed",
  },
  menuPdf: "/my-menu.pdf",
  pageBackground: "/page_background.jpg",
} as const;

export type SiteConfig = typeof siteConfig;
