import { Suspense } from "react";
import { EditProductClient } from "./edit-product-client";

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
          Loading product…
        </div>
      }
    >
      <EditProductClient />
    </Suspense>
  );
}
