"use client";

import {
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import {
  bulkDeleteProductsAction,
  deleteProductAction,
  listProductsAction,
} from "@/actions/products";
import { listCategoriesAction } from "@/actions/categories";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { formatPkr } from "@/lib/utils/money";
import { cn } from "@/lib/utils";

type ProductRow = {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  salePrice: number;
  discountPercent: number | null;
  createdAt: string | Date;
  category: { id: string; name: string };
};

type CategoryOption = { id: string; name: string };

export function ProductsTable() {
  const router = useRouter();
  const [products, setProducts] = React.useState<ProductRow[]>([]);
  const [categories, setCategories] = React.useState<CategoryOption[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [discount, setDiscount] = React.useState("all");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [deleteIds, setDeleteIds] = React.useState<string[] | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    const [productsResult, categoriesResult] = await Promise.all([
      listProductsAction({
        query,
        categoryId: category === "all" ? undefined : category,
        discount: discount as "all" | "with" | "without",
        page: 1,
        pageSize: 100,
      }),
      listCategoriesAction(),
    ]);
    if (!productsResult.ok) {
      setError(productsResult.error);
      setLoading(false);
      return;
    }
    setProducts(productsResult.data.items as ProductRow[]);
    setTotal(productsResult.data.total);
    if (categoriesResult.ok) {
      setCategories(categoriesResult.data as CategoryOption[]);
    }
    setLoading(false);
  }, [query, category, discount]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const allSelected =
    products.length > 0 && products.every((p) => selected.has(p.id));

  async function confirmDelete() {
    if (!deleteIds?.length) return;
    const result =
      deleteIds.length === 1
        ? await deleteProductAction(deleteIds[0])
        : await bulkDeleteProductsAction({ ids: deleteIds });
    if (!result.ok) {
      toast.add({ title: "Delete failed", description: result.error, type: "error" });
      return;
    }
    toast.add({ title: "Deleted", type: "success" });
    setDeleteIds(null);
    setSelected(new Set());
    router.refresh();
    await load();
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Products"
        description="Manage your store catalog and product inventory."
        actions={
          <Link
            href="/admin/product/new"
            className={cn(
              buttonVariants({ size: "lg" }),
              "font-heading text-xs font-extrabold uppercase",
            )}
          >
            <PlusIcon data-icon="inline-start" className="size-4" />
            New Product
          </Link>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products…"
          className="h-10 max-w-md rounded-2xl bg-background"
          aria-label="Search products"
        />
        <div className="flex flex-wrap items-center gap-2">
          {selected.size > 0 ? (
            <Button
              type="button"
              variant="destructive"
              className="font-heading text-xs font-extrabold uppercase"
              onClick={() => setDeleteIds([...selected])}
            >
              <Trash2Icon data-icon="inline-start" className="size-4" />
              Delete selected ({selected.size})
            </Button>
          ) : null}
          <Select value={category} onValueChange={(v) => setCategory(v ?? "all")}>
            <SelectTrigger className="h-10 min-w-40 rounded-2xl border-border bg-background">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={discount} onValueChange={(v) => setDiscount(v ?? "all")}>
            <SelectTrigger className="h-10 min-w-40 rounded-2xl border-border bg-background">
              <SelectValue placeholder="Discount" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All discounts</SelectItem>
              <SelectItem value="with">With discount</SelectItem>
              <SelectItem value="without">No discount</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error} — ensure DATABASE_URL is set and run prisma generate + migrate.
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-4 py-3">
          <p className="font-heading text-sm font-bold uppercase">
            Catalog ({total})
          </p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={(checked) => {
                    setSelected(
                      checked ? new Set(products.map((p) => p.id)) : new Set(),
                    );
                  }}
                  aria-label="Select all products"
                />
              </TableHead>
              <TableHead className="w-12">#</TableHead>
              <TableHead className="w-16">Image</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Original</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Sale</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                  No products yet.
                </TableCell>
              </TableRow>
            ) : (
              products.map((product, index) => (
                <TableRow
                  key={product.id}
                  data-state={selected.has(product.id) ? "selected" : undefined}
                >
                  <TableCell>
                    <Checkbox
                      checked={selected.has(product.id)}
                      onCheckedChange={(checked) => {
                        setSelected((current) => {
                          const next = new Set(current);
                          if (checked) next.add(product.id);
                          else next.delete(product.id);
                          return next;
                        });
                      }}
                      aria-label={`Select ${product.name}`}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                  <TableCell>
                    <div className="relative size-11 overflow-hidden rounded-xl bg-muted">
                      <Image
                        src={product.imageUrl}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="44px"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.id}</p>
                  </TableCell>
                  <TableCell>{product.category.name}</TableCell>
                  <TableCell>{formatPkr(product.price)}</TableCell>
                  <TableCell>
                    {product.discountPercent && product.discountPercent > 0
                      ? `${product.discountPercent}%`
                      : "—"}
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatPkr(product.salePrice)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(product.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon" }),
                          "rounded-full",
                        )}
                        aria-label={`Actions for ${product.name}`}
                      >
                        <MoreHorizontalIcon className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          render={<Link href={`/admin/product/${product.id}`} />}
                        >
                          <PencilIcon />
                          Update product
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleteIds([product.id])}
                        >
                          <Trash2Icon />
                          Delete product
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteIds?.length)}
        onOpenChange={(open) => {
          if (!open) setDeleteIds(null);
        }}
        title={
          deleteIds && deleteIds.length > 1
            ? "Delete selected products"
            : "Delete product"
        }
        description="This removes the product and storage image when configured."
        confirmLabel={
          deleteIds && deleteIds.length > 1 ? "Delete selected" : "Delete Product"
        }
        onConfirm={() => {
          void confirmDelete();
        }}
      />
    </div>
  );
}
