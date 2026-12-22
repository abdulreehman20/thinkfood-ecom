-- Product popular flag
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "isPopular" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS "Product_isPopular_idx" ON "Product"("isPopular");

-- Contact replied status
ALTER TABLE "ContactMessage" ADD COLUMN IF NOT EXISTS "isReplied" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS "ContactMessage_isReplied_idx" ON "ContactMessage"("isReplied");

-- Delivery areas
CREATE TABLE IF NOT EXISTS "DeliveryArea" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "fee" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "DeliveryArea_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "DeliveryArea_name_key" ON "DeliveryArea"("name");
CREATE UNIQUE INDEX IF NOT EXISTS "DeliveryArea_slug_key" ON "DeliveryArea"("slug");
CREATE INDEX IF NOT EXISTS "DeliveryArea_name_idx" ON "DeliveryArea"("name");

-- Store settings singleton
CREATE TABLE IF NOT EXISTS "StoreSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "taxPercent" INTEGER NOT NULL DEFAULT 15,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StoreSettings_pkey" PRIMARY KEY ("id")
);
INSERT INTO "StoreSettings" ("id", "taxPercent", "updatedAt")
VALUES ('default', 15, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- Order delivery area snapshots + events
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "deliveryAreaId" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "deliveryAreaName" TEXT;
CREATE INDEX IF NOT EXISTS "Order_deliveryAreaId_idx" ON "Order"("deliveryAreaId");
ALTER TABLE "Order" DROP CONSTRAINT IF EXISTS "Order_deliveryAreaId_fkey";
ALTER TABLE "Order" ADD CONSTRAINT "Order_deliveryAreaId_fkey"
  FOREIGN KEY ("deliveryAreaId") REFERENCES "DeliveryArea"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "OrderStatusEvent" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OrderStatusEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "OrderStatusEvent_orderId_createdAt_idx" ON "OrderStatusEvent"("orderId", "createdAt");
ALTER TABLE "OrderStatusEvent" DROP CONSTRAINT IF EXISTS "OrderStatusEvent_orderId_fkey";
ALTER TABLE "OrderStatusEvent" ADD CONSTRAINT "OrderStatusEvent_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
