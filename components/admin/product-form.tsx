"use client";

import { ArrowLeftIcon, ImageIcon, SparklesIcon, UploadIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { createCategoryAction, listCategoriesAction } from "@/actions/categories";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/products";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { computeSalePrice, formatPkr } from "@/lib/utils/money";
import { cn } from "@/lib/utils";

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
};

export function ProductForm({ mode, product }: ProductFormProps) {
  const router = useRouter();
  const [categories, setCategories] = React.useState<
    { id: string; name: string }[]
  >([]);
  const [form, setForm] = React.useState<FormState>({
    categoryId: product?.categoryId ?? "",
    name: product?.name ?? "",
    description: product?.description ?? "",
    originalPrice: product ? String(product.price) : "",
    discountPercent: product ? String(product.discountPercent ?? 0) : "0",
    discountLabel: product?.discountLabel ?? "",
    image: product?.imageUrl ?? "",
  });
  const [imageUrl, setImageUrl] = React.useState("");
  const [newCategory, setNewCategory] = React.useState("");
  const fileRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    void (async () => {
      const result = await listCategoriesAction();
      if (result.ok) {
        const list = result.data as { id: string; name: string }[];
        setCategories(list);
        if (!form.categoryId && list[0]) {
          setForm((current) => ({ ...current, categoryId: list[0].id }));
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const originalPrice = Number(form.originalPrice) || 0;
  const discountPercent = Number(form.discountPercent) || 0;
  const salePrice = computeSalePrice(originalPrice, discountPercent);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const payload = {
      name: form.name,
      description: form.description,
      categoryId: form.categoryId,
      price: originalPrice,
      discountPercent,
      discountLabel: form.discountLabel || null,
      imageUrl: form.image,
    };

    const result =
      mode === "edit" && product
        ? await updateProductAction({ id: product.id, ...payload })
        : await createProductAction(payload);

    if (!result.ok) {
      toast.add({
        title: "Save failed",
        description: result.error,
        type: "error",
      });
      return;
    }

    toast.add({
      title: mode === "edit" ? "Product saved" : "Product created",
      type: "success",
    });
    router.push("/admin/product");
    router.refresh();
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <div className="flex items-start gap-3">
        <Link
          href="/admin/product"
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
            <h2 className="font-heading text-base font-extrabold uppercase">
              Basic Information
            </h2>
            <div className="mt-4 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(value) => {
                    if (value) setField("categoryId", value);
                  }}
                >
                  <SelectTrigger
                    id="category"
                    className="h-10 w-full rounded-2xl border-border bg-background"
                  >
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="New category name"
                    className="h-9 rounded-2xl"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    className="rounded-2xl"
                    onClick={async () => {
                      if (!newCategory.trim()) return;
                      const result = await createCategoryAction({
                        name: newCategory.trim(),
                      });
                      if (!result.ok) {
                        toast.add({
                          title: "Category failed",
                          description: result.error,
                          type: "error",
                        });
                        return;
                      }
                      setCategories((current) => [...current, result.data]);
                      setField("categoryId", result.data.id);
                      setNewCategory("");
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="name">Product Name</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="h-7 rounded-full bg-primary/20 text-xs font-semibold"
                    onClick={() =>
                      toast.add({
                        title: "Rephrase",
                        description: "AI placeholder — wire later.",
                        type: "info",
                      })
                    }
                  >
                    <SparklesIcon data-icon="inline-start" className="size-3.5" />
                    Rephrase
                  </Button>
                </div>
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
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="h-7 rounded-full bg-primary/20 text-xs font-semibold"
                    onClick={() =>
                      toast.add({
                        title: "Generate",
                        description: "AI placeholder — wire later.",
                        type: "info",
                      })
                    }
                  >
                    <SparklesIcon data-icon="inline-start" className="size-3.5" />
                    Generate
                  </Button>
                </div>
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
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <h2 className="font-heading text-base font-extrabold uppercase">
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
                    <Label htmlFor="discountPercent">Discount Percent (%)</Label>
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
              <h2 className="font-heading text-base font-extrabold uppercase">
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
                  // File upload needs Neon storage env; URL paste works without it.
                  // Preview uses object URL; persist still needs a public image URL or upload.
                  setField("image", URL.createObjectURL(file));
                  toast.add({
                    title: "Preview only",
                    description:
                      "Paste a public image URL to persist until Blob upload is wired in the action.",
                    type: "warning",
                  });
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
              <div className="flex items-center gap-3 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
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
                    setField("image", imageUrl.trim());
                    setImageUrl("");
                  }}
                >
                  + Add
                </Button>
              </div>
              {form.image ? (
                <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted">
                  <Image
                    src={form.image}
                    alt={form.name || "Product preview"}
                    fill
                    className="object-cover"
                    sizes="360px"
                    unoptimized={
                      form.image.startsWith("blob:") ||
                      form.image.startsWith("http")
                    }
                  />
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
            className="h-12 w-full rounded-2xl font-heading text-sm font-extrabold uppercase"
          >
            {mode === "create" ? "Create Product" : "Save Changes"}
          </Button>
        </div>
      </div>
    </form>
  );
}
