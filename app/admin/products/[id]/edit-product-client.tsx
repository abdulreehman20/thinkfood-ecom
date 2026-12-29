"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import * as React from "react";
import { getProductAction } from "@/actions/products";
import { ProductForm } from "@/components/admin/product-form";
import { ProductFormSkeleton } from "@/components/storefront/storefront-skeletons";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EditProductClient() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = React.useState<
    | {
        id: string;
        name: string;
        description: string;
        categoryId: string;
        price: number;
        discountPercent: number | null;
        discountLabel: string | null;
        imageUrl: string;
        imageKey?: string | null;
        isPopular?: boolean;
        sizes: string[];
        updatedAt: Date | string;
      }
    | null
    | undefined
  >(undefined);

  React.useEffect(() => {
    void (async () => {
      const result = await getProductAction(params.id);
      if (!result.ok) {
        setProduct(null);
        return;
      }
      setProduct(result.data);
    })();
  }, [params.id]);

  if (product === undefined) {
    return <ProductFormSkeleton />;
  }

  if (!product) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-muted/40 px-6 text-center">
        <p className="font-heading text-lg font-extrabold">Product not found</p>
        <Link
          href="/admin/products"
          className={cn(
            buttonVariants({ size: "lg" }),
            "font-heading text-xs font-extrabold",
          )}
        >
          Back to products
        </Link>
      </div>
    );
  }

  return (
    <ProductForm
      key={`${product.id}:${new Date(product.updatedAt).getTime()}`}
      mode="edit"
      product={product}
    />
  );
}
