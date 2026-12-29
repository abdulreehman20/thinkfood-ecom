"use client";

import {
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import * as React from "react";
import {
  createDeliveryAreaAction,
  deleteDeliveryAreaAction,
  listDeliveryAreasAction,
  updateDeliveryAreaAction,
} from "@/actions/delivery";
import {
  AdminPageHeader,
  AdminPageSkeleton,
  AdminPagination,
  DeleteConfirmDialog,
} from "@/components/admin";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Label } from "@/components/ui/label";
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
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useLiveRefresh } from "@/hooks/use-live-refresh";
import { cn } from "@/lib/utils";
import { formatPkr } from "@/lib/utils/money";

type AreaRow = {
  id: string;
  name: string;
  fee: number;
  createdAt: string | Date;
};

export default function AdminDeliveryPage() {
  const [items, setItems] = React.useState<AreaRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebouncedValue(query, ADMIN_SEARCH_DEBOUNCE_MS);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [dialog, setDialog] = React.useState<
    { mode: "create" } | { mode: "edit"; area: AreaRow } | null
  >(null);
  const [name, setName] = React.useState("");
  const [fee, setFee] = React.useState("");
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    const result = await listDeliveryAreasAction({
      query: debouncedQuery,
      page,
      pageSize: ADMIN_PAGE_SIZE,
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    setItems(result.data.items as AreaRow[]);
    setTotal(result.data.total);
  }, [debouncedQuery, page]);

  React.useEffect(() => {
    void load();
  }, [load]);
  useLiveRefresh(load);

  React.useEffect(() => {
    void debouncedQuery;
    setPage(1);
  }, [debouncedQuery]);

  function openCreate() {
    setName("");
    setFee("");
    setDialog({ mode: "create" });
  }

  function openEdit(area: AreaRow) {
    setName(area.name);
    setFee(String(area.fee));
    setDialog({ mode: "edit", area });
  }

  async function saveArea() {
    setSaving(true);
    const payload = { name: name.trim(), fee: Number(fee) };
    const result =
      dialog?.mode === "edit"
        ? await updateDeliveryAreaAction({ id: dialog.area.id, ...payload })
        : await createDeliveryAreaAction(payload);
    setSaving(false);
    if (!result.ok) {
      toast.add({
        title:
          dialog?.mode === "edit" ? "Area not updated" : "Area not created",
        description: result.error,
        type: "error",
      });
      return;
    }
    toast.add({
      title: dialog?.mode === "edit" ? "Area updated" : "Area created",
      type: "success",
    });
    setDialog(null);
    await load();
  }

  if (loading && items.length === 0 && !error) {
    return <AdminPageSkeleton />;
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Delivery"
        description="Add neighborhood areas and the delivery fee charged at checkout."
      />

      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search areas…"
          className="h-10 max-w-md rounded-2xl bg-background"
          aria-label="Search delivery areas"
        />
        <Button
          type="button"
          className="font-heading text-xs font-extrabold"
          onClick={openCreate}
        >
          <PlusIcon data-icon="inline-start" className="size-4" />
          New Area
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Fee</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  No delivery areas yet.
                </TableCell>
              </TableRow>
            ) : (
              items.map((area, index) => (
                <TableRow key={area.id}>
                  <TableCell className="text-muted-foreground">
                    {(page - 1) * ADMIN_PAGE_SIZE + index + 1}
                  </TableCell>
                  <TableCell className="font-medium">{area.name}</TableCell>
                  <TableCell>{formatPkr(area.fee)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(area.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon" }),
                          "rounded-full",
                        )}
                        aria-label={`Actions for ${area.name}`}
                      >
                        <MoreHorizontalIcon className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(area)}>
                          <PencilIcon />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleteId(area.id)}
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
        open={Boolean(dialog)}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading font-extrabold">
              {dialog?.mode === "edit" ? "Edit area" : "New area"}
            </DialogTitle>
            <DialogDescription>
              Name the neighborhood and set its delivery fee in PKR.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="area-name">Area name</Label>
              <Input
                id="area-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-10 rounded-2xl"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="area-fee">Delivery fee (Rs.)</Label>
              <Input
                id="area-fee"
                type="number"
                min={0}
                value={fee}
                onChange={(event) => setFee(event.target.value)}
                className="h-10 rounded-2xl"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialog(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={saving}
              onClick={() => void saveArea()}
            >
              {saving ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Delete delivery area"
        description="Orders keep the saved area name. New checkouts will no longer offer this area."
        confirmLabel="Delete area"
        onConfirm={async () => {
          if (!deleteId) return;
          const result = await deleteDeliveryAreaAction(deleteId);
          if (!result.ok) {
            toast.add({
              title: "Area not deleted",
              description: result.error,
              type: "error",
            });
            return;
          }
          toast.add({ title: "Area deleted", type: "success" });
          await load();
        }}
      />
    </div>
  );
}
