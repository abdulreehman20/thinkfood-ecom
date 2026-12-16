export type MenuCategory = {
  id: string;
  label: string;
  /** In-page anchor, e.g. `#pizza` */
  href: string;
  bannerImage: string;
};

export type MenuNavTab = {
  id: string;
  label: string;
  href: string;
};

export type MenuProduct = {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  image: string;
  price: number;
  originalPrice?: number;
  spicy?: boolean;
  popular?: boolean;
  chefSpecial?: boolean;
};

export const popularTab: MenuNavTab = {
  id: "popular",
  label: "Popular",
  href: "#popular",
};

export const menuCategories: MenuCategory[] = [
  {
    id: "starter",
    label: "Starter",
    href: "#starter",
    bannerImage: "/categories/starter.jpeg",
  },
  {
    id: "burgers",
    label: "Burgers",
    href: "#burgers",
    bannerImage: "/categories/burger.jpeg",
  },
  {
    id: "pizza",
    label: "Pizza",
    href: "#pizza",
    bannerImage: "/categories/pizza.jpeg",
  },
  {
    id: "sandwiches",
    label: "Sandwiches",
    href: "#sandwiches",
    bannerImage: "/categories/sandwiches.jpeg",
  },
  {
    id: "steaks",
    label: "Steaks",
    href: "#steaks",
    bannerImage: "/categories/steaks.jpeg",
  },
  {
    id: "pasta",
    label: "Pasta",
    href: "#pasta",
    bannerImage: "/categories/pasta.jpeg",
  },
  {
    id: "noodles",
    label: "Noodles",
    href: "#noodles",
    bannerImage: "/categories/noodles.jpeg",
  },
  {
    id: "rice",
    label: "Rice",
    href: "#rice",
    bannerImage: "/categories/rice.jpeg",
  },
  {
    id: "fries",
    label: "Fries",
    href: "#fries",
    bannerImage: "/categories/fries.jpeg",
  },
  {
    id: "rolls",
    label: "Rolls",
    href: "#rolls",
    bannerImage: "/categories/roll.jpeg",
  },
  {
    id: "sauces",
    label: "Sauces",
    href: "#sauces",
    bannerImage: "/categories/sauces.jpeg",
  },
  {
    id: "toppings",
    label: "Toppings",
    href: "#toppings",
    bannerImage: "/categories/topping.jpeg",
  },
];

/** Popular + every category tab (for CategoryTabs). */
export const menuNavTabs: MenuNavTab[] = [
  popularTab,
  ...menuCategories.map(({ id, label, href }) => ({ id, label, href })),
];

const images = [
  "/demo/foodsinn.webp",
  "/demo/foodsinn (1).webp",
  "/demo/foodsinn (2).webp",
] as const;

export const menuProducts: MenuProduct[] = [
  // Starter
  {
    id: "dynamite-chicken",
    name: "Dynamite Chicken",
    description:
      "Serves 1 or 2 — crispy deep-fried chicken cubes tossed in chef-made dynamite sauce.",
    categoryId: "starter",
    image: images[1],
    price: 696,
    originalPrice: 995,
    spicy: true,
    popular: true,
    chefSpecial: true,
  },
  {
    id: "golden-crunchy-prawns",
    name: "Golden Crunchy Prawns (5 Pcs)",
    description: "Tempura-style prawns with garlic chili dip and fresh lime.",
    categoryId: "starter",
    image: images[2],
    price: 3250,
  },
  {
    id: "stuffed-finger-chicken",
    name: "Stuffed Finger Chicken",
    description: "Crispy chicken fingers stuffed with cheese and herbs.",
    categoryId: "starter",
    image: images[0],
    price: 750,
    originalPrice: 899,
    chefSpecial: true,
  },

  // Burgers
  {
    id: "crispy-zinger-burger",
    name: "Crispy Zinger Burger",
    description:
      "Crunchy fried chicken fillet, spicy mayo, iceberg, and toasted bun.",
    categoryId: "burgers",
    image: images[1],
    price: 484,
    originalPrice: 645,
    spicy: true,
    popular: true,
  },
  {
    id: "classic-beef-burger",
    name: "Classic Beef Burger",
    description: "Char-grilled beef patty, cheddar, pickles, and house sauce.",
    categoryId: "burgers",
    image: images[0],
    price: 620,
    originalPrice: 750,
  },

  // Pizza
  {
    id: "chicken-tikka-pizza",
    name: "Chicken Tikka Pizza",
    description: '12" thin crust with tikka chicken, onions, and mozzarella.',
    categoryId: "pizza",
    image: images[2],
    price: 1299,
    originalPrice: 1599,
    popular: true,
    spicy: true,
  },
  {
    id: "cheese-lover-pizza",
    name: "Cheese Lover Pizza",
    description: "Four-cheese blend on a golden hand-tossed base.",
    categoryId: "pizza",
    image: images[1],
    price: 1199,
  },

  // Sandwiches
  {
    id: "club-sandwich",
    name: "Club Sandwich",
    description: "Triple-layer chicken, egg, mayo, and crisp lettuce.",
    categoryId: "sandwiches",
    image: images[0],
    price: 896,
    originalPrice: 1195,
  },
  {
    id: "american-grilled-sandwich",
    name: "American Grilled Sandwich",
    description: "Grilled chicken, cheddar, and smoky BBQ mayo.",
    categoryId: "sandwiches",
    image: images[1],
    price: 950,
    originalPrice: 1200,
    chefSpecial: true,
  },
  {
    id: "fajita-sandwich",
    name: "Fajita Sandwich",
    description: "Sizzling fajita chicken with peppers in toasted bread.",
    categoryId: "sandwiches",
    image: images[2],
    price: 980,
    originalPrice: 1250,
    spicy: true,
    chefSpecial: true,
  },

  // Steaks
  {
    id: "chicken-steak",
    name: "Chicken Steak",
    description:
      "Serves 1 or 2 — 2 pieces of char-grilled chicken with pepper sauce.",
    categoryId: "steaks",
    image: images[0],
    price: 1339,
    originalPrice: 1695,
  },
  {
    id: "beef-steak",
    name: "Beef Steak",
    description: "Juicy grilled beef steak with mashed potato and gravy.",
    categoryId: "steaks",
    image: images[1],
    price: 1899,
    originalPrice: 2299,
  },

  // Pasta
  {
    id: "alfredo-fettuccine",
    name: "Alfredo Fettuccine Pasta",
    description:
      "Creamy alfredo sauce tossed with fettuccine and grilled chicken.",
    categoryId: "pasta",
    image: images[2],
    price: 1023,
    originalPrice: 1295,
    popular: true,
  },
  {
    id: "spicy-penne-pasta",
    name: "Spicy Penne Pasta",
    description: "Penne in a spicy tomato cream sauce with chicken.",
    categoryId: "pasta",
    image: images[0],
    price: 999,
    originalPrice: 1199,
    spicy: true,
  },
  {
    id: "parmesan-chicken-pasta",
    name: "Parmesan Chicken Pasta",
    description: "Pasta tossed with parmesan cream and crispy chicken.",
    categoryId: "pasta",
    image: images[1],
    price: 1149,
  },

  // Noodles
  {
    id: "chicken-chowmein",
    name: "Chicken Chowmein",
    description:
      "Wok-tossed noodles with chicken, peppers, and ThinkFood chili oil.",
    categoryId: "noodles",
    image: images[0],
    price: 521,
    originalPrice: 695,
    spicy: true,
  },
  {
    id: "veg-hakka-noodles",
    name: "Veg Hakka Noodles",
    description: "Classic hakka noodles with mixed vegetables.",
    categoryId: "noodles",
    image: images[2],
    price: 420,
  },

  // Rice
  {
    id: "egg-fried-rice",
    name: "Egg Fried Rice",
    description: "Classic wok rice with eggs, spring onion, and light soy.",
    categoryId: "rice",
    image: images[1],
    price: 420,
  },
  {
    id: "chicken-fried-rice",
    name: "Chicken Fried Rice",
    description: "Wok-fried rice with chicken, veggies, and garlic soy.",
    categoryId: "rice",
    image: images[0],
    price: 520,
    originalPrice: 620,
  },

  // Fries
  {
    id: "loaded-fries",
    name: "Loaded Fries",
    description: "Crispy fries topped with cheese sauce and jalapeños.",
    categoryId: "fries",
    image: images[2],
    price: 450,
    originalPrice: 550,
    spicy: true,
  },
  {
    id: "classic-fries",
    name: "Classic Fries",
    description: "Golden salted fries — perfect side for any meal.",
    categoryId: "fries",
    image: images[1],
    price: 280,
  },

  // Rolls
  {
    id: "chicken-boti-roll",
    name: "Chicken Boti Roll",
    description: "Spiced chicken boti wrapped in soft paratha.",
    categoryId: "rolls",
    image: images[0],
    price: 380,
    originalPrice: 450,
    spicy: true,
  },
  {
    id: "mayo-garlic-roll",
    name: "Mayo Garlic Roll",
    description: "Crispy chicken strips with garlic mayo in a soft roll.",
    categoryId: "rolls",
    image: images[2],
    price: 360,
  },

  // Sauces
  {
    id: "dynamite-sauce",
    name: "Dynamite Sauce",
    description: "Extra portion of our signature dynamite sauce.",
    categoryId: "sauces",
    image: images[1],
    price: 120,
  },
  {
    id: "garlic-mayo",
    name: "Garlic Mayo",
    description: "Creamy garlic mayo dip — great with fries and rolls.",
    categoryId: "sauces",
    image: images[0],
    price: 100,
  },

  // Toppings
  {
    id: "extra-cheese",
    name: "Extra Cheese",
    description: "Add a generous layer of melted mozzarella.",
    categoryId: "toppings",
    image: images[2],
    price: 150,
  },
  {
    id: "jalapenos",
    name: "Jalapeños",
    description: "Fresh sliced jalapeños for an extra kick.",
    categoryId: "toppings",
    image: images[1],
    price: 80,
    spicy: true,
  },
];

const POPULAR_LIMIT = 3;

export function getPopularProducts(limit = POPULAR_LIMIT): MenuProduct[] {
  return menuProducts.filter((product) => product.popular).slice(0, limit);
}

export function getProductsByCategory(categoryId: string): MenuProduct[] {
  return menuProducts.filter((product) => product.categoryId === categoryId);
}

export function matchesProductQuery(
  product: MenuProduct,
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    product.name.toLowerCase().includes(q) ||
    product.description.toLowerCase().includes(q)
  );
}
