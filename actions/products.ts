"use server";

import { revalidatePath, updateTag } from "next/cache";
import {
  type ActionResult,
  fail,
  failFrom,
  invalid,
  ok,
} from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteStoredImage, uploadProductImage } from "@/lib/storage";
import {
  createProduct,
  deleteProduct,
  deleteProducts,
  getProductById,
  listProducts,
  updateProduct,
} from "@/repositories/products";
import {
  bulkIdsSchema,
  productInputSchema,
  productListQuerySchema,
  productUpdateSchema,
} from "@/validations/product";

function revalidateProducts() {
  updateTag("catalog");
  revalidatePath("/admin/products");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  revalidatePath("/menu");
}

export async function uploadProductImageAction(formData: FormData) {
  try {
    await requireAdmin();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return fail("Choose an image file");
    }
    return ok(await uploadProductImage(file));
  } catch (error) {
    console.error("[products] upload", error);
    return failFrom(
      error,
      "The image could not be uploaded. Please try again.",
    );
  }
}

export async function listProductsAction(raw: unknown) {
  await requireAdmin();
  const parsed = productListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) return invalid(parsed.error);
  const data = await listProducts(parsed.data);
  return ok(data);
}

export async function getProductAction(
  id: string,
): Promise<
  ActionResult<NonNullable<Awaited<ReturnType<typeof getProductById>>>>
> {
  await requireAdmin();
  const product = await getProductById(id);
  if (!product) return fail("Product not found");
  return ok(product);
}

export async function createProductAction(
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const parsed = productInputSchema.safeParse(raw);
    if (!parsed.success) {
      return invalid(parsed.error);
    }
    const product = await createProduct(parsed.data);
    revalidateProducts();
    return ok({ id: product.id });
  } catch (error) {
    console.error("[products] create", error);
    return failFrom(
      error,
      "The product could not be created. Please try again.",
    );
  }
}

export async function updateProductAction(
  raw: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const parsed = productUpdateSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);

    const existing = await getProductById(parsed.data.id);
    if (!existing) return fail("Product not found");

    const { id, ...rest } = parsed.data;
    if (rest.imageUrl && rest.imageUrl !== existing.imageUrl) {
      await deleteStoredImage(existing.imageKey);
    }

    const updated = await updateProduct(id, rest);
    if (!updated) return fail("Product was not saved. Try again.");
    if (rest.imageUrl && rest.imageUrl !== existing.imageUrl) {
      await db.orderItem.updateMany({
        where: { productId: id },
        data: { imageUrl: rest.imageUrl },
      });
    }
    revalidateProducts();
    return ok({ id: updated.id });
  } catch (error) {
    console.error("[products] update", error);
    return failFrom(
      error,
      "The product could not be updated. Please try again.",
    );
  }
}

export async function deleteProductAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const existing = await getProductById(id);
    if (!existing) return fail("Product not found");
    await deleteStoredImage(existing.imageKey);
    await deleteProduct(id);
    revalidateProducts();
    return ok({ id });
  } catch (error) {
    console.error("[products] delete", error);
    return failFrom(
      error,
      "The product could not be deleted. Please try again.",
    );
  }
}

export async function bulkDeleteProductsAction(
  raw: unknown,
): Promise<ActionResult<{ count: number }>> {
  try {
    await requireAdmin();
    const parsed = bulkIdsSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);

    const products = await Promise.all(
      parsed.data.ids.map((id) => getProductById(id)),
    );
    for (const product of products) {
      if (product?.imageKey) await deleteStoredImage(product.imageKey);
    }
    const result = await deleteProducts(parsed.data.ids);
    revalidateProducts();
    return ok({ count: result.count });
  } catch (error) {
    console.error("[products] bulkDelete", error);
    return failFrom(
      error,
      "The selected products could not be deleted. Please try again.",
    );
  }
}
