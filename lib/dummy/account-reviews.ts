export type PendingReview = {
  id: string;
  productName: string;
  image: string;
  orderedOn: string;
  orderId: string;
};

export type SubmittedReview = {
  id: string;
  productName: string;
  image: string;
  reviewedOn: string;
  rating: number;
  title: string;
  text: string;
  verified: boolean;
};

export const pendingReviews: PendingReview[] = [
  {
    id: "pr-1",
    productName: "Dynamite Chicken",
    image: "/demo/foodsinn.webp",
    orderedOn: "June 21, 2026",
    orderId: "2ACD818FB1",
  },
  {
    id: "pr-2",
    productName: "Crispy Zinger Burger",
    image: "/demo/foodsinn (1).webp",
    orderedOn: "June 21, 2026",
    orderId: "2ACD818FB1",
  },
  {
    id: "pr-3",
    productName: "Chicken Tikka Pizza",
    image: "/demo/foodsinn (2).webp",
    orderedOn: "June 14, 2026",
    orderId: "91BF004A2E",
  },
];

export const submittedReviews: SubmittedReview[] = [
  {
    id: "sr-1",
    productName: "Alfredo Fettuccine Pasta",
    image: "/demo/foodsinn.webp",
    reviewedOn: "June 12, 2026",
    rating: 5,
    title: "Creamy and perfect",
    text: "Rich sauce, generous chicken, arrived hot. Will order again.",
    verified: true,
  },
  {
    id: "sr-2",
    productName: "Loaded Fries",
    image: "/demo/foodsinn (1).webp",
    reviewedOn: "June 8, 2026",
    rating: 4,
    title: "Great late-night side",
    text: "Crispy base and bold cheese — a little spicy for kids but we loved it.",
    verified: true,
  },
];
