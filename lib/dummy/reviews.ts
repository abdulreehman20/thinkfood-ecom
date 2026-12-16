/**
 * Dummy Google-style reviews.
 * Swap this array for a future Google Reviews sync without changing the carousel API.
 */
export type Review = {
  id: string;
  authorName: string;
  authorInitials: string;
  rating: number;
  text: string;
  relativeTime: string;
  source: "google";
};

export const reviews: Review[] = [
  {
    id: "rev-1",
    authorName: "Ayesha Khan",
    authorInitials: "AK",
    rating: 5,
    text: "Dynamite chicken is dangerously good. Ordered twice in one week — packaging stayed hot and the sauce hits hard.",
    relativeTime: "2 weeks ago",
    source: "google",
  },
  {
    id: "rev-2",
    authorName: "Hassan Raza",
    authorInitials: "HR",
    rating: 5,
    text: "Best late-night noodles in the area. Chowmein is perfectly wok-tossed and the staff always confirms spicy level.",
    relativeTime: "1 month ago",
    source: "google",
  },
  {
    id: "rev-3",
    authorName: "Sara Malik",
    authorInitials: "SM",
    rating: 4,
    text: "Crispy zinger was juicy and crunchy. Delivery was on time. Would love a bigger dessert menu.",
    relativeTime: "3 weeks ago",
    source: "google",
  },
  {
    id: "rev-4",
    authorName: "Bilal Ahmed",
    authorInitials: "BA",
    rating: 5,
    text: "Midnight deal is unreal value. Enough for two hungry people after a long shift.",
    relativeTime: "5 days ago",
    source: "google",
  },
  {
    id: "rev-5",
    authorName: "Fatima Noor",
    authorInitials: "FN",
    rating: 5,
    text: "Clean packaging, bold flavors, and the corn soup tastes homemade. ThinkFood is our new default order.",
    relativeTime: "1 week ago",
    source: "google",
  },
];
