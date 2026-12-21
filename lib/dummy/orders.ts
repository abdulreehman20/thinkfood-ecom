export type OrderStatus = "placed" | "confirmed" | "delivered";

export type OrderItemThumb = {
  id: string;
  name: string;
  image: string;
};

export type Order = {
  id: string;
  status: OrderStatus;
  placedOn: string;
  itemCount: number;
  address: string;
  total: number;
  thumbs: OrderItemThumb[];
};

export const accountOrders: Order[] = [
  {
    id: "2ACD818FB1",
    status: "confirmed",
    placedOn: "June 21, 2026",
    itemCount: 2,
    address: "Shop 12, Food Street, Karachi",
    total: 1874,
    thumbs: [
      {
        id: "t1",
        name: "Dynamite Chicken",
        image: "/demo/foodsinn.webp",
      },
      {
        id: "t2",
        name: "Crispy Zinger Burger",
        image: "/demo/foodsinn (1).webp",
      },
    ],
  },
  {
    id: "91BF004A2E",
    status: "delivered",
    placedOn: "June 14, 2026",
    itemCount: 3,
    address: "Block A, SMCHS, Karachi",
    total: 3120,
    thumbs: [
      {
        id: "t3",
        name: "Chicken Tikka Pizza",
        image: "/demo/foodsinn (2).webp",
      },
      {
        id: "t4",
        name: "Loaded Fries",
        image: "/demo/foodsinn.webp",
      },
    ],
  },
  {
    id: "07425C65",
    status: "placed",
    placedOn: "June 10, 2026",
    itemCount: 1,
    address: "Clifton Block 5, Karachi",
    total: 696,
    thumbs: [
      {
        id: "t5",
        name: "Dynamite Chicken",
        image: "/demo/foodsinn (1).webp",
      },
    ],
  },
];
