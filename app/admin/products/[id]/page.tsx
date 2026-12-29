import { Suspense } from "react";
import { ProductFormSkeleton } from "@/components/storefront/storefront-skeletons";
import { EditProductClient } from "./edit-product-client";

export default function EditProductPage() {
  return (
    <Suspense fallback={<ProductFormSkeleton />}>
      <EditProductClient />
    </Suspense>
  );
}
