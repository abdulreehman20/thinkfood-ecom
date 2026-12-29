import { z } from "zod";
import { ORDER_STATUSES } from "@/constants/order-status";
import { PAYMENT_STATUSES } from "@/constants/payment-status";
import { PRODUCT_SIZES } from "@/constants/product-sizes";

export const orderListQuerySchema = z.object({
  query: z.string().optional(),
  status: z
    .enum(["all", ...ORDER_STATUSES])
    .optional()
    .default("all"),
  date: z.enum(["all", "today", "week", "month"]).optional().default("all"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(15),
});

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(ORDER_STATUSES, "Choose a valid order status."),
});

export const updatePaymentStatusSchema = z.object({
  orderId: z.string().min(1),
  paymentStatus: z.enum(PAYMENT_STATUSES, "Choose a valid payment status."),
});

export const placeOrderSchema = z.object({
  customerName: z
    .string()
    .min(1, "Full name is required.")
    .max(120, "Full name must be 120 characters or fewer."),
  customerPhone: z
    .string()
    .min(7, "Enter a valid mobile number.")
    .max(20, "Enter a valid mobile number."),
  shippingAddress: z
    .string()
    .min(3, "Enter your complete delivery address.")
    .max(500, "Delivery address must be 500 characters or fewer."),
  landmark: z
    .string()
    .max(200, "Landmark must be 200 characters or fewer.")
    .optional(),
  customerEmail: z
    .string()
    .max(200, "Email address must be 200 characters or fewer.")
    .optional(),
  deliveryInstructions: z
    .string()
    .max(500, "Delivery instructions must be 500 characters or fewer.")
    .optional(),
  paymentType: z.literal(
    "COD",
    "Only Cash on Delivery is available right now.",
  ),
  fulfillmentType: z.enum(["DELIVERY", "PICKUP"]).default("DELIVERY"),
  deliveryAreaId: z.string().min(1).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce
          .number()
          .int()
          .min(1, "Quantity must be at least 1.")
          .max(99, "You can order up to 99 of each item."),
        size: z.enum(PRODUCT_SIZES, "Choose a valid size.").optional(),
        specialInstructions: z
          .string()
          .max(500, "Item instructions must be 500 characters or fewer.")
          .optional(),
      }),
    )
    .min(1, "Your cart is empty."),
});
