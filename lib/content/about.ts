export type AboutSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export const aboutIntro =
  "Welcome to ThinkFood — where late-night cravings meet bold Chinese street flavor.";

export const aboutSections: AboutSection[] = [
  {
    id: "welcome",
    title: "Where flavors meet the night",
    paragraphs: [
      "Located in the heart of Karachi on Food Street, ThinkFood brings fire-kissed noodles, crispy bites, and chef specials together with warm Pakistani hospitality. We are more than a place to eat — we are a destination for memorable late-night dining.",
    ],
  },
  {
    id: "concept",
    title: "Our concept",
    paragraphs: [
      "At ThinkFood, we believe food sets the mood. Whether you’re planning a cozy dinner, a family gathering, or an after-hours office feast, we offer the setting and the menu to match your appetite.",
    ],
  },
  {
    id: "journey",
    title: "A culinary journey",
    paragraphs: [
      "Our menu takes you through a flavorful mix of Chinese street classics and comfort favorites, featuring:",
    ],
    bullets: [
      "Crispy starters and chef specials",
      "Burgers, pizza, and sandwiches built for sharing",
      "Pastas, noodles, and wok-fried rice",
      "Steaks, fries, rolls, and add-on sauces",
      "Seasonal deals and late-night combos",
    ],
  },
  {
    id: "experience",
    title: "The ThinkFood experience",
    paragraphs: [
      "From the moment you arrive, you’ll notice the difference: bold branding, attentive service, and a family-friendly vibe designed to make every visit enjoyable. Whether it is your first order or a returning craving, our goal is consistency in taste, speed, and hospitality.",
    ],
  },
  {
    id: "location",
    title: "Our location",
    paragraphs: [
      "ThinkFood is situated on Food Street, Karachi, with convenient access for diners across the city. Easy reservations, WhatsApp ordering, and a comfortable environment help make every visit smooth and relaxing.",
    ],
  },
  {
    id: "promise",
    title: "Our promise",
    paragraphs: [
      "At ThinkFood, quality is more than a standard — it is a promise. We prepare each dish using fresh ingredients, crafted by chefs who understand the art of bold, comforting cooking.",
      "We do not just serve food. We create moods, memories, and moments that last. Visit ThinkFood to experience the perfect blend of flavor and hospitality. We look forward to welcoming you.",
    ],
  },
];
