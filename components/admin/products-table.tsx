"use client";

import {
  EyeIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  StarIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { listCategoriesAction } from "@/actions/categories";
import {
  bulkDeleteProductsAction,
  deleteProductAction,
  listProductsAction,
  updateProductAction,
} from "@/actions/products";
import {
  AdminPageHeader,
  AdminPageSkeleton,
  AdminPagination,
} from "@/components/admin";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";
import { ProductImage } from "@/components/product-image";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { ADMIN_PAGE_SIZE, ADMIN_SEARCH_DEBOUNCE_MS } from "@/constants/admin";
import { productSizeLabel } from "@/constants/product-sizes";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useLiveRefresh } from "@/hooks/use-live-refresh";
import { formatDisplayName } from "@/lib/format-display-name";
import { cn } from "@/lib/utils";
import { formatPkr } from "@/lib/utils/money";

type ProductRow = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  price: number;
  salePrice: number;
  discountPercent: number | null;
  discountLabel: string | null;
  isPopular: boolean;
  isActive: boolean;
  sizes: string[];
  createdAt: string | Date;
  category: { id: string; name: string };
};

type CategoryOption = { id: string; name: string };

export function ProductsTable() {
  const router = useRouter();
  const [products, setProducts] = React.useState<ProductRow[]>([]);
  const [categories, setCategories] = React.useState<CategoryOption[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebouncedValue(query, ADMIN_SEARCH_DEBOUNCE_MS);
  const [category, setCategory] = React.useState("all");
  const [discount, setDiscount] = React.useState("all");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [deleteIds, setDeleteIds] = React.useState<string[] | null>(null);
  const [view, setView] = React.useState<ProductRow | null>(null);

  const load = React.useCallback(async () => {
    const [productsResult, categoriesResult] = await Promise.all([
      listProductsAction({
        query: debouncedQuery,
        categoryId: category === "all" ? undefined : category,
        discount: discount as "all" | "with" | "without",
        page,
        pageSize: ADMIN_PAGE_SIZE,
      }),
      listCategoriesAction(),
    ]);
    if (!productsResult.ok) {
      setError(productsResult.error);
      setLoading(false);
      return;
    }
    setError(null);
    setProducts(productsResult.data.items as ProductRow[]);
    setTotal(productsResult.data.total);
    if (categoriesResult.ok) {
      setCategories(categoriesResult.data as CategoryOption[]);
    }
    setLoading(false);
  }, [debouncedQuery, category, discount, page]);

  React.useEffect(() => {
    void load();
  }, [load]);
  useLiveRefresh(load);

  React.useEffect(() => {
    void debouncedQuery;
    void category;
    void discount;
    setPage(1);
  }, [debouncedQuery, category, discount]);

  const allSelected =
    products.length > 0 && products.every((p) => selected.has(p.id));

  async function confirmDelete() {
    if (!deleteIds?.length) return;
    const result =
      deleteIds.length === 1
        ? await deleteProductAction(deleteIds[0])
        : await bulkDeleteProductsAction({ ids: deleteIds });
    if (!result.ok) {
      toast.add({
        title: "Product not deleted",
        description: result.error,
        type: "error",
      });
      return;
    }
    toast.add({
      title:
        deleteIds.length === 1
          ? "Product deleted"
          : `${deleteIds.length} products deleted`,
      type: "success",
    });
    setDeleteIds(null);
    setSelected(new Set());
    router.refresh();
    await load();
  }

  async function togglePopular(product: ProductRow) {
    const isPopular = !product.isPopular;
    const setPopular = (value: boolean) =>
      setProducts((current) =>
        current.map((row) =>
          row.id === product.id ? { ...row, isPopular: value } : row,
        ),
      );
    setPopular(isPopular);
    const result = await updateProductAction({ id: product.id, isPopular });
    if (!result.ok) {
      setPopular(product.isPopular);
      toast.add({
        title: "Popular tag not updated",
        description: result.error,
        type: "error",
      });
      return;
    }
    toast.add({
      title: isPopular ? "Marked as popular" : "Removed from popular",
      description: formatDisplayName(product.name),
      type: "success",
    });
  }

  if (loading && products.length === 0 && !error) {
    return <AdminPageSkeleton />;
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Products"
        description="Manage your store catalog and product inventory."
        actions={
          <Link
            href="/admin/product/new"
            className={cn(
              buttonVariants({ size: "lg" }),
              "font-heading text-xs font-extrabold",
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
          placeholder="Search products or categories…"
          className="h-10 max-w-md rounded-2xl bg-background"
          aria-label="Search products"
        />
        <div className="flex flex-wrap items-center gap-2">
          {selected.size > 0 ? (
            <Button
              type="button"
              variant="destructive"
              className="font-heading text-xs font-extrabold"
              onClick={() => setDeleteIds([...selected])}
            >
              <Trash2Icon data-icon="inline-start" className="size-4" />
              Delete selected ({selected.size})
            </Button>
          ) : null}
          <Select
            items={[
              { value: "all", label: "Filter by category" },
              ...categories.map((item) => ({
                value: item.id,
                label: formatDisplayName(item.name),
              })),
            ]}
            value={category}
            onValueChange={(v) => setCategory(v ?? "all")}
          >
            <SelectTrigger className="h-10 min-w-44 rounded-2xl border-border bg-background">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Filter by category</SelectItem>
              {categories.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {formatDisplayName(item.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            items={{
              all: "Filter by discount",
              with: "With discount",
              without: "No discount",
            }}
            value={discount}
            onValueChange={(v) => setDiscount(v ?? "all")}
          >
            <SelectTrigger className="h-10 min-w-44 rounded-2xl border-border bg-background">
              <SelectValue placeholder="Filter by discount" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Filter by discount</SelectItem>
              <SelectItem value="with">With discount</SelectItem>
              <SelectItem value="without">No discount</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-4 py-3">
          <p className="font-heading text-sm font-bold">Catalog ({total})</p>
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
              <TableHead>Popular</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={12}
                  className="h-24 text-center text-muted-foreground"
                >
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
                      aria-label={`Select ${formatDisplayName(product.name)}`}
                    />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {(page - 1) * ADMIN_PAGE_SIZE + index + 1}
                  </TableCell>
                  <TableCell>
                    <div className="relative size-11 overflow-hidden rounded-xl bg-muted">
                      <ProductImage
                        src={product.imageUrl}
                        alt=""
                        sizes="44px"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">
                      {formatDisplayName(product.name)}
                    </p>
                  </TableCell>
                  <TableCell>
                    {formatDisplayName(product.category.name)}
                  </TableCell>
                  <TableCell>{formatPkr(product.price)}</TableCell>
                  <TableCell>
                    {product.discountPercent && product.discountPercent > 0
                      ? `${product.discountPercent}%`
                      : "—"}
                  </TableCell>
                  <TableCell className="font-semibold">
                    {formatPkr(product.salePrice)}
                  </TableCell>
                  <TableCell>
                    {product.isPopular ? (
                      <Badge className="border-transparent bg-primary text-primary-foreground">
                        Popular
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>
                    {product.sizes.map(productSizeLabel).join(", ") || "—"}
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
                        aria-label={`Actions for ${formatDisplayName(product.name)}`}
                      >
                        <MoreHorizontalIcon className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem onClick={() => setView(product)}>
                          <EyeIcon />
                          View product
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          render={
                            <Link href={`/admin/product/${product.id}`} />
                          }
                        >
                          <PencilIcon />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => void togglePopular(product)}
                        >
                          <StarIcon />
                          {product.isPopular
                            ? "Remove from popular"
                            : "Mark as popular"}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleteIds([product.id])}
                        >
                          <Trash2Icon />
                          Delete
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

      <AdminPagination
        page={page}
        total={total}
        pageSize={ADMIN_PAGE_SIZE}
        onPageChange={setPage}
      />

      <Dialog
        open={Boolean(view)}
        onOpenChange={(open) => !open && setView(null)}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-md"
        >
          {view ? (
            <>
              <div className="relative h-40 w-full overflow-hidden bg-muted">
                <ProductImage
                  src={view.imageUrl}
                  alt={formatDisplayName(view.name)}
                  sizes="(max-width: 640px) 100vw, 448px"
                />
                <DialogClose
                  render={
                    <Button
                      variant="secondary"
                      size="icon-sm"
                      className="absolute top-3 right-3 rounded-full"
                      aria-label="Close"
                    />
                  }
                >
                  <XIcon />
                </DialogClose>
              </div>
              <div className="flex flex-col gap-4 p-6">
                <DialogHeader>
                  <DialogTitle className="font-heading font-extrabold">
                    {formatDisplayName(view.name)}
                  </DialogTitle>
                  <DialogDescription>
                    {formatDisplayName(view.category.name)}
                  </DialogDescription>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">
                  {view.description}
                </p>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Price</dt>
                    <dd className="font-semibold">{formatPkr(view.price)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Sale</dt>
                    <dd className="font-semibold">
                      {formatPkr(view.salePrice)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Popular</dt>
                    <dd>{view.isPopular ? "Yes" : "No"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Active</dt>
                    <dd>{view.isActive ? "Yes" : "No"}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-muted-foreground">Sizes</dt>
                    <dd>
                      {view.sizes.map(productSizeLabel).join(", ") || "—"}
                    </dd>
                  </div>
                </dl>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleteIds?.length)}
        onOpenChange={(open) => {
          if (!open) setDeleteIds(null);
        }}
        title={
          deleteIds && deleteIds.length > 1
            ? "Delete selected products?"
            : "Delete this product?"
        }
        description="This removes the product from the catalog and deletes its stored image when configured."
        confirmLabel={
          deleteIds && deleteIds.length > 1
            ? "Delete selected"
            : "Delete product"
        }
        onConfirm={confirmDelete}
      />
    </div>
  );
}
