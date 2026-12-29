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
import {
  createCategory,
  deleteCategory,
  listCategories,
} from "@/repositories/categories";
import { categoryInputSchema } from "@/validations/product";

export async function listCategoriesAction() {
  await requireAdmin();
  return ok(await listCategories());
}

export async function createCategoryAction(
  raw: unknown,
): Promise<ActionResult<{ id: string; name: string; slug: string }>> {
  try {
    await requireAdmin();
    const parsed = categoryInputSchema.safeParse(raw);
    if (!parsed.success) return invalid(parsed.error);
    const category = await createCategory(parsed.data);
    updateTag("catalog");
    revalidatePath("/admin/products");
    revalidatePath("/");
    revalidatePath("/menu");
    return ok({
      id: category.id,
      name: category.name,
      slug: category.slug,
    });
  } catch (error) {
    console.error("[categories] create", error);
    return failFrom(
      error,
      "The category could not be created. Please try again.",
    );
  }
}

export async function deleteCategoryAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    await deleteCategory(id);
    updateTag("catalog");
    revalidatePath("/admin/products");
    revalidatePath("/");
    revalidatePath("/menu");
    return ok({ id });
  } catch (error) {
    if (error instanceof Error && error.message === "CATEGORY_IN_USE") {
      return fail(
        "Category still has products — reassign or delete them first",
      );
    }
    console.error("[categories] delete", error);
    return failFrom(
      error,
      "The category could not be deleted. Please try again.",
    );
  }
}
