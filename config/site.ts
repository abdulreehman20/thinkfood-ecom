export const siteConfig = {
  name: "ThinkFood",
  tagline: "Bold late-night Chinese street food",
  description:
    "ThinkFood serves fire-kissed noodles, crispy bites, and chef specials made for late nights and loud tables.",
  phone: "03111111111",
  phoneHref: "tel:03111111111",
  email: "hello@thinkfood.pk",
  emailHref: "mailto:hello@thinkfood.pk",
  address: "Shop 12, Food Street, Karachi",
  hours: [
    { label: "Mon – Thu", value: "12:00 PM – 12:00 AM" },
    { label: "Fri – Sun", value: "12:00 PM – 2:00 AM" },
  ],
  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    tiktok: "https://tiktok.com",
  },
} as const;

export type SiteConfig = typeof siteConfig;
