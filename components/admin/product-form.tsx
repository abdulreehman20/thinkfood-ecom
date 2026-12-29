"use client";

import {
  ArrowLeftIcon,
  ImageIcon,
  Loader2Icon,
  UploadIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import {
  createCategoryAction,
  listCategoriesAction,
} from "@/actions/categories";
import {
  createProductAction,
  updateProductAction,
  uploadProductImageAction,
} from "@/actions/products";
import { ProductImage } from "@/components/product-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { PRODUCT_SIZE_LABEL, PRODUCT_SIZES } from "@/constants/product-sizes";
import { formatDisplayName } from "@/lib/format-display-name";
import { cn } from "@/lib/utils";
import { computeSalePrice, formatPkr } from "@/lib/utils/money";

type ProductFormProps = {
  mode: "create" | "edit";
  product?: {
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
    sizes?: string[];
  };
};

type FormState = {
  categoryId: string;
  name: string;
  description: string;
  originalPrice: string;
  discountPercent: string;
  discountLabel: string;
  image: string;
  isPopular: boolean;
  sizes: string[];
};

/**
 * Cache Components keeps visited routes mounted, so the previous product would
 * still be in the fields. bfcacheId changes on every push, giving a clean form.
 */
export function ProductForm(props: ProductFormProps) {
  const { bfcacheId } = useRouter();
  return <ProductFormFields key={bfcacheId} {...props} />;
}

function ProductFormFields({ mode, product }: ProductFormProps) {
  const router = useRouter();
  const [categories, setCategories] = React.useState<
    { id: string; name: string }[]
  >([]);
  const [form, setForm] = React.useState<FormState>({
    categoryId: product?.categoryId ?? "",
    name: product?.name ? formatDisplayName(product.name) : "",
    description: product?.description ?? "",
    originalPrice: product ? String(product.price) : "",
    discountPercent: product ? String(product.discountPercent ?? 0) : "0",
    discountLabel: product?.discountLabel ?? "",
    image: product?.imageUrl ?? "",
    isPopular: product?.isPopular ?? false,
    sizes: product?.sizes ?? [],
  });
  const [imageUrl, setImageUrl] = React.useState("");
  const [categoryQuery, setCategoryQuery] = React.useState("");
  const [categoryOpen, setCategoryOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [pendingFile, setPendingFile] = React.useState<File | null>(null);

  const seedCategoryId = product?.categoryId;

  React.useEffect(() => {
    void (async () => {
      const result = await listCategoriesAction();
      if (result.ok) {
        const list = result.data as { id: string; name: string }[];
        setCategories(list);
        const selected =
          list.find((item) => item.id === seedCategoryId) ?? list[0];
        if (selected) {
          setForm((current) => ({
            ...current,
            categoryId: current.categoryId || selected.id,
          }));
          setCategoryQuery(formatDisplayName(selected.name));
        }
      }
    })();
  }, [seedCategoryId]);

  const originalPrice = Number(form.originalPrice) || 0;
  const discountPercent = Number(form.discountPercent) || 0;
  const salePrice = computeSalePrice(originalPrice, discountPercent);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const selectedCategory = categories.find(
    (item) => item.id === form.categoryId,
  );
  const filteredCategories = categories.filter((item) =>
    item.name.toLowerCase().includes(categoryQuery.trim().toLowerCase()),
  );
  const canCreateCategory =
    categoryQuery.trim().length > 0 &&
    !categories.some(
      (item) => item.name.toLowerCase() === categoryQuery.trim().toLowerCase(),
    );

  async function createCategoryFromQuery() {
    const name = categoryQuery.trim();
    if (!name) return;
    const result = await createCategoryAction({ name });
    if (!result.ok) {
      toast.add({
        title: "Category not created",
        description: result.error,
        type: "error",
      });
      return;
    }
    setCategories((current) => [...current, result.data]);
    setField("categoryId", result.data.id);
    setCategoryQuery(result.data.name);
    setCategoryOpen(false);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    let imageUrl = form.image;
    let imageKey = product?.imageKey ?? null;
    if (pendingFile) {
      const body = new FormData();
      body.set("file", pendingFile);
      const uploaded = await uploadProductImageAction(body);
      if (!uploaded.ok) {
        setPending(false);
        toast.add({
          title: "Image not uploaded",
          description: uploaded.error,
          type: "error",
        });
        return;
      }
      imageUrl = uploaded.data.imageUrl;
      imageKey = uploaded.data.imageKey;
    }
    const payload = {
      name: form.name,
      description: form.description,
      categoryId: form.categoryId,
      price: originalPrice,
      discountPercent,
      discountLabel: form.discountLabel || null,
      imageUrl,
      imageKey,
      isPopular: form.isPopular,
      sizes: form.sizes,
    };

    const result =
      mode === "edit" && product
        ? await updateProductAction({ id: product.id, ...payload })
        : await createProductAction(payload);

    if (!result.ok) {
      setPending(false);
      toast.add({
        title: mode === "edit" ? "Product not saved" : "Product not created",
        description: result.error,
        type: "error",
      });
      return;
    }

    toast.add({
      title: mode === "edit" ? "Product saved" : "Product created",
      type: "success",
    });
    setPending(false);
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <div className="flex items-start gap-3">
        <Link
          href="/admin/products"
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-lg" }),
            "rounded-full",
          )}
          aria-label="Back to products"
        >
          <ArrowLeftIcon className="size-5" />
        </Link>
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
            {mode === "create" ? "New Product" : "Edit Product"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "create"
              ? "Add a new product to your store catalog."
              : "Update product details and pricing."}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <h2 className="font-heading text-base font-extrabold">
              Basic Information
            </h2>
            <div className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  placeholder="e.g. Crispy Zinger Burger"
                  className="h-10 rounded-2xl bg-background"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="category">Category</Label>
                <div className="relative">
                  <Input
                    id="category"
                    value={
                      categoryOpen
                        ? categoryQuery
                        : selectedCategory
                          ? formatDisplayName(selectedCategory.name)
                          : categoryQuery
                    }
                    onChange={(event) => {
                      setCategoryQuery(event.target.value);
                      setCategoryOpen(true);
                    }}
                    onFocus={() => {
                      setCategoryQuery(
                        selectedCategory
                          ? formatDisplayName(selectedCategory.name)
                          : "",
                      );
                      setCategoryOpen(true);
                    }}
                    placeholder="Search or type a new category"
                    className="h-10 rounded-2xl bg-background"
                    autoComplete="off"
                  />
                  {categoryOpen ? (
                    <ul className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-2xl border border-border bg-popover p-1 shadow-lg">
                      {filteredCategories.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-muted"
                            onClick={() => {
                              setField("categoryId", item.id);
                              setCategoryQuery(formatDisplayName(item.name));
                              setCategoryOpen(false);
                            }}
                          >
                            {formatDisplayName(item.name)}
                          </button>
                        </li>
                      ))}
                      {canCreateCategory ? (
                        <li>
                          <button
                            type="button"
                            className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium hover:bg-muted"
                            onClick={() => void createCategoryFromQuery()}
                          >
                            Create “{categoryQuery.trim()}”
                          </button>
                        </li>
                      ) : null}
                    </ul>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(event) =>
                    setField("description", event.target.value)
                  }
                  placeholder="Brief product description…"
                  className="min-h-28 rounded-2xl bg-background"
                />
              </div>

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-medium">
                  Sizes{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {PRODUCT_SIZES.map((size) => (
                    <label
                      key={size}
                      htmlFor={`product-size-${size}`}
                      className="flex h-10 cursor-pointer items-center gap-2 rounded-2xl border border-border bg-background px-3 text-sm has-data-checked:border-primary has-data-checked:bg-primary/10"
                    >
                      <Checkbox
                        id={`product-size-${size}`}
                        checked={form.sizes.includes(size)}
                        onCheckedChange={(checked) =>
                          setField(
                            "sizes",
                            PRODUCT_SIZES.filter((item) =>
                              item === size
                                ? checked
                                : form.sizes.includes(item),
                            ),
                          )
                        }
                      />
                      {PRODUCT_SIZE_LABEL[size]}
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Customers must pick a size when at least one is selected.
                </p>
              </fieldset>

              <label
                htmlFor="product-is-popular"
                className="flex w-fit items-center gap-2 text-sm"
              >
                <Checkbox
                  id="product-is-popular"
                  checked={form.isPopular}
                  onCheckedChange={(checked) =>
                    setField("isPopular", Boolean(checked))
                  }
                />
                Mark as popular
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <h2 className="font-heading text-base font-extrabold">
              Pricing & Discount
            </h2>
            <div className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="originalPrice">Original Price (Rs.)</Label>
                <Input
                  id="originalPrice"
                  type="number"
                  min={0}
                  step={1}
                  value={form.originalPrice}
                  onChange={(event) =>
                    setField("originalPrice", event.target.value)
                  }
                  placeholder="0"
                  className="h-10 rounded-2xl bg-background"
                  required
                />
              </div>
              <div className="rounded-2xl border border-border bg-muted/40 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="discountPercent">
                      Discount Percent (%)
                    </Label>
                    <Input
                      id="discountPercent"
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={form.discountPercent}
                      onChange={(event) =>
                        setField("discountPercent", event.target.value)
                      }
                      className="h-10 rounded-2xl bg-background"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="discountLabel">Discount Label</Label>
                    <Input
                      id="discountLabel"
                      value={form.discountLabel}
                      onChange={(event) =>
                        setField("discountLabel", event.target.value)
                      }
                      placeholder="e.g. 20% OFF"
                      className="h-10 rounded-2xl bg-background"
                    />
                  </div>
                </div>
                <p className="mt-4 rounded-xl bg-background px-3 py-2 text-sm text-muted-foreground">
                  Sale price:{" "}
                  <span className="font-heading font-extrabold text-foreground">
                    {formatPkr(salePrice)}
                  </span>
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-4">
          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-extrabold">
                Product Images
              </h2>
              <span className="text-sm text-muted-foreground">
                {form.image ? 1 : 0}
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  setPendingFile(file);
                  setField("image", URL.createObjectURL(file));
                }}
              />
              <Button
                type="button"
                variant="outline"
                className="h-10 w-full rounded-2xl"
                onClick={() => fileRef.current?.click()}
              >
                <UploadIcon data-icon="inline-start" className="size-4" />
                Choose Files
              </Button>
              <div className="flex items-center gap-3 text-[10px] font-semibold tracking-wide text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                Or paste URL
                <span className="h-px flex-1 bg-border" />
              </div>
              <div className="flex gap-2">
                <Input
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  placeholder="Paste image URL…"
                  className="h-10 rounded-2xl bg-background"
                />
                <Button
                  type="button"
                  variant="secondary"
                  className="h-10 shrink-0 rounded-2xl"
                  onClick={() => {
                    if (!imageUrl.trim()) return;
                    setPendingFile(null);
                    setField("image", imageUrl.trim());
                    setImageUrl("");
                  }}
                >
                  + Add
                </Button>
              </div>
              {form.image ? (
                <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted">
                  {form.image.startsWith("blob:") ? (
                    <Image
                      src={form.image}
                      alt={form.name || "Product preview"}
                      fill
                      className="object-contain p-2"
                      sizes="360px"
                      unoptimized
                    />
                  ) : (
                    <ProductImage
                      src={form.image}
                      alt={form.name || "Product preview"}
                      fit="contain"
                      sizes="360px"
                      className="p-2"
                    />
                  )}
                </div>
              ) : (
                <div className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/30 text-muted-foreground">
                  <ImageIcon className="size-8 opacity-50" />
                  <p className="text-sm">Add product images</p>
                </div>
              )}
            </div>
          </section>

          <Button
            type="submit"
            size="lg"
            disabled={pending}
            className="h-12 w-full rounded-2xl font-heading text-sm font-extrabold"
          >
            {pending ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                {mode === "create" ? "Creating…" : "Saving…"}
              </>
            ) : mode === "create" ? (
              "Create Product"
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
