/**
 * Google reviews shown on the storefront.
 * Swap this array for a future live Google Reviews sync without changing the carousel API.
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
    authorName: "Sajizaaziq Bansal",
    authorInitials: "SB",
    rating: 5,
    text: "The food is very delicious and tasty. I like the atmosphere and service.",
    relativeTime: "5 months ago",
    source: "google",
  },
  {
    id: "rev-2",
    authorName: "Muhid Ali",
    authorInitials: "MA",
    rating: 5,
    text: "Amazing place to eat but don't have a dining space.",
    relativeTime: "11 months ago",
    source: "google",
  },
  {
    id: "rev-3",
    authorName: "muhammad babar",
    authorInitials: "MB",
    rating: 5,
    text: "Reasonable price and good taste.",
    relativeTime: "6 months ago",
    source: "google",
  },
  {
    id: "rev-4",
    authorName: "Huda Umer",
    authorInitials: "HU",
    rating: 5,
    text: "Best pizza and best pasta in the town. I ordered at home but they served it very fresh and hot.",
    relativeTime: "2 years ago",
    source: "google",
  },
  {
    id: "rev-5",
    authorName: "Umme Huzaifa",
    authorInitials: "UH",
    rating: 5,
    text: "Delicious food in very reasonable price. Quick home delivery.",
    relativeTime: "4 years ago",
    source: "google",
  },
  {
    id: "rev-6",
    authorName: "Anas Hameedi",
    authorInitials: "AH",
    rating: 5,
    text: "Delicious fast food items with affordable price and with all health precautionary measures.",
    relativeTime: "5 years ago",
    source: "google",
  },
  {
    id: "rev-7",
    authorName: "Mehndi by Moon",
    authorInitials: "MM",
    rating: 5,
    text: "So fresh and tasty, best quality and fast service. Recommend.",
    relativeTime: "Edited 4 years ago",
    source: "google",
  },
  {
    id: "rev-8",
    authorName: "Demanded Only",
    authorInitials: "DO",
    rating: 4,
    text: "Good place for low price food and delicious taste also.",
    relativeTime: "6 years ago",
    source: "google",
  },
  {
    id: "rev-9",
    authorName: "MTRS",
    authorInitials: "MT",
    rating: 3,
    text: "Food quality is average.",
    relativeTime: "5 years ago",
    source: "google",
  },
  {
    id: "rev-10",
    authorName: "Jamal Khan",
    authorInitials: "JK",
    rating: 5,
    text: "Pizza fries are amazing.",
    relativeTime: "4 years ago",
    source: "google",
  },
  {
    id: "rev-11",
    authorName: "Danish Hanif",
    authorInitials: "DH",
    rating: 4,
    text: "Best pizza fries.",
    relativeTime: "5 years ago",
    source: "google",
  },
];
