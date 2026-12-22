"use client";

import { MoreHorizontalIcon } from "lucide-react";
import * as React from "react";
import {
  deleteContactAction,
  listContactsAction,
  markContactRepliedAction,
} from "@/actions/contacts";
import {
  AdminPageHeader,
  AdminPageSkeleton,
  AdminPagination,
  DeleteConfirmDialog,
} from "@/components/admin";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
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
import { cn } from "@/lib/utils";

type ContactRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  isReplied: boolean;
  createdAt: string | Date;
};

export default function AdminContactPage() {
  const [items, setItems] = React.useState<ContactRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebouncedValue(query, ADMIN_SEARCH_DEBOUNCE_MS);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [view, setView] = React.useState<ContactRow | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const result = await listContactsAction({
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
    setItems(result.data.items as ContactRow[]);
    setTotal(result.data.total);
  }, [debouncedQuery, page]);

  React.useEffect(() => {
    void load();
  }, [load]);

  React.useEffect(() => {
    void debouncedQuery;
    setPage(1);
  }, [debouncedQuery]);

  if (loading && items.length === 0 && !error) {
    return <AdminPageSkeleton />;
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Contact"
        description="Review customer messages and mark them replied."
      />

      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search messages…"
        className="h-10 max-w-md rounded-2xl bg-background"
        aria-label="Search contact messages"
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Message</TableHead>
              <TableHead>Status</TableHead>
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
                  colSpan={8}
                  className="h-24 text-center text-muted-foreground"
                >
                  No contact messages yet.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell className="text-muted-foreground">
                    {(page - 1) * ADMIN_PAGE_SIZE + index + 1}
                  </TableCell>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.email}</TableCell>
                  <TableCell>{item.phone ?? "—"}</TableCell>
                  <TableCell className="max-w-56 truncate text-muted-foreground">
                    {item.message}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        item.isReplied
                          ? "border-transparent bg-emerald-100 text-emerald-900"
                          : "border-transparent bg-amber-100 text-amber-900"
                      }
                    >
                      {item.isReplied ? "Replied" : "UnReplied"}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {new Date(item.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon" }),
                          "rounded-full",
                        )}
                        aria-label={`Actions for ${item.name}`}
                      >
                        <MoreHorizontalIcon className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setView(item)}>
                          View contact
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={item.isReplied}
                          onClick={() => {
                            void (async () => {
                              const result = await markContactRepliedAction(
                                item.id,
                              );
                              if (!result.ok) {
                                toast.add({
                                  title: "Update failed",
                                  description: result.error,
                                  type: "error",
                                });
                                return;
                              }
                              toast.add({
                                title: "Marked as replied",
                                type: "success",
                              });
                              await load();
                            })();
                          }}
                        >
                          Mark replied
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleteId(item.id)}
                        >
                          Delete contact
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
        <DialogContent className="sm:max-w-lg">
          {view ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading font-extrabold uppercase">
                  {view.name}
                </DialogTitle>
                <DialogDescription>
                  {new Date(view.createdAt).toLocaleString()}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Email:</span>{" "}
                  {view.email}
                </p>
                <p>
                  <span className="text-muted-foreground">Phone:</span>{" "}
                  {view.phone ?? "—"}
                </p>
                <p className="whitespace-pre-wrap rounded-2xl border border-border bg-muted/40 p-3">
                  {view.message}
                </p>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Delete contact"
        description="This permanently removes the message from the inbox."
        confirmLabel="Delete contact"
        onConfirm={() => {
          if (!deleteId) return;
          void (async () => {
            const result = await deleteContactAction(deleteId);
            if (!result.ok) {
              toast.add({
                title: "Delete failed",
                description: result.error,
                type: "error",
              });
              return;
            }
            toast.add({ title: "Contact deleted", type: "success" });
            setDeleteId(null);
            await load();
          })();
        }}
      />
    </div>
  );
}
