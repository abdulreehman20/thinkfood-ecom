export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const contactFaqs: FaqItem[] = [
  {
    id: "hours",
    question: "What are ThinkFood’s opening hours?",
    answer:
      "We’re open Monday–Thursday from 12:00 PM to 12:00 AM, and Friday–Sunday from 12:00 PM to 2:00 AM. Holiday hours may vary — call or WhatsApp us to confirm.",
  },
  {
    id: "payment",
    question: "Do you accept cards and online payments?",
    answer:
      "Yes. We accept major debit/credit cards and popular online payment methods at checkout. Cash on delivery may also be available depending on your area.",
  },
  {
    id: "discounts",
    question: "How do deals and discounts work?",
    answer:
      "Featured deals appear under Popular Items and category banners. Discounted prices show the sale amount next to the original strikethrough price. Promo codes (when offered) can be applied at checkout.",
  },
  {
    id: "events",
    question: "Can ThinkFood host private events or large groups?",
    answer:
      "Absolutely. For birthdays, office dinners, or late-night gatherings, WhatsApp or email us with your date, guest count, and menu preferences. We’ll help plan portions and timing.",
  },
  {
    id: "menu-style",
    question: "Is ThinkFood à la carte only, or do you offer buffet?",
    answer:
      "Our everyday menu is à la carte — order exactly what you crave. Seasonal or festival buffets may run on select dates; follow our social channels for announcements.",
  },
  {
    id: "reservations",
    question: "Do I need a reservation for dine-in?",
    answer:
      "Walk-ins are welcome. For peak evenings or larger parties, we recommend reserving ahead via phone or WhatsApp so we can hold a table for you.",
  },
];
