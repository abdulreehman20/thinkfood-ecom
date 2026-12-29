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
  address:
    "5-A 12/14, Nazimabad No. 5, Paposh Nagar (near Sarafa Bazar), Karachi",
  city: "",
  website: "https://thinkfood.pk",
  hours: [{ label: "Daily", value: "6PM - 3AM" }],
  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
  },
  maps: {
    openUrl:
      "https://www.google.com/maps/place/Think+Foods+for/@24.9220009,67.0198145,17z/data=!3m1!4b1!4m14!1m7!3m6!1s0x3eb33f93f39564c7:0x8e0b673bb483c53e!2sThink+Foods+for!8m2!3d24.9219961!4d67.0223894!16s%2Fg%2F11mg4bfmtm!3m5!1s0x3eb33f93f39564c7:0x8e0b673bb483c53e!8m2!3d24.9219961!4d67.0223894!16s%2Fg%2F11mg4bfmtm?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
    embedUrl:
      "https://maps.google.com/maps?q=Think+Foods+for/@24.9219961,67.0223894&z=17&output=embed",
  },
  menuPdf: "/my-menu.pdf",
  pageBackground: "/page_background.jpg",
} as const;

export type SiteConfig = typeof siteConfig;

export function siteAddress() {
  return siteConfig.city
    ? `${siteConfig.address}, ${siteConfig.city}`
    : siteConfig.address;
}
