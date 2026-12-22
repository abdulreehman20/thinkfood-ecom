import { z } from "zod";
import { ORDER_STATUSES } from "@/constants/order-status";
import { PAYMENT_STATUSES } from "@/constants/payment-status";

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
  status: z.enum(ORDER_STATUSES),
});

export const updatePaymentStatusSchema = z.object({
  orderId: z.string().min(1),
  paymentStatus: z.enum(PAYMENT_STATUSES),
});

export const placeOrderSchema = z.object({
  customerName: z.string().min(1).max(120),
  customerPhone: z.string().min(7).max(20),
  shippingAddress: z.string().min(3).max(500),
  landmark: z.string().max(200).optional(),
  customerEmail: z.string().max(200).optional(),
  deliveryInstructions: z.string().max(500).optional(),
  paymentType: z.literal("COD"),
  fulfillmentType: z.enum(["DELIVERY", "PICKUP"]).default("DELIVERY"),
  deliveryAreaId: z.string().min(1).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(99),
        specialInstructions: z.string().max(500).optional(),
      }),
    )
    .min(1),
});
