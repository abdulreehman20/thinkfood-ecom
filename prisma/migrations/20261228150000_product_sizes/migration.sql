-- Optional sizes per product, and the size chosen on each order line
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "sizes" TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "OrderItem" ADD COLUMN IF NOT EXISTS "size" TEXT;
