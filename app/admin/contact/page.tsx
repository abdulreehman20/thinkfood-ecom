"use client";

import {
  CheckIcon,
  EyeIcon,
  MailIcon,
  MoreHorizontalIcon,
  PhoneIcon,
  Trash2Icon,
} from "lucide-react";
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

type ContactRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  isReplied: boolean;
  createdAt: string | Date;
};

function StatusBadge({ isReplied }: { isReplied: boolean }) {
  return (
    <Badge
      className={
        isReplied
          ? "border-transparent bg-emerald-100 text-emerald-900"
          : "border-transparent bg-amber-100 text-amber-900"
      }
    >
      {isReplied ? "Replied" : "Not replied"}
    </Badge>
  );
}

export default function AdminContactPage() {
  const [items, setItems] = React.useState<ContactRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebouncedValue(query, ADMIN_SEARCH_DEBOUNCE_MS);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [view, setView] = React.useState<ContactRow | null>(null);
  const [deleting, setDeleting] = React.useState<ContactRow | null>(null);

  const load = React.useCallback(async () => {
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
  useLiveRefresh(load);

  React.useEffect(() => {
    void debouncedQuery;
    setPage(1);
  }, [debouncedQuery]);

  async function markReplied(id: string) {
    const result = await markContactRepliedAction(id);
    if (!result.ok) {
      toast.add({
        title: "Message not updated",
        description: result.error,
        type: "error",
      });
      return;
    }
    toast.add({ title: "Marked as replied", type: "success" });
    setView(null);
    await load();
  }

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
                    <StatusBadge isReplied={item.isReplied} />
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
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem onClick={() => setView(item)}>
                          <EyeIcon />
                          View contact
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={item.isReplied}
                          onClick={() => void markReplied(item.id)}
                        >
                          <CheckIcon />
                          Mark replied
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleting(item)}
                        >
                          <Trash2Icon />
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          {view ? (
            <>
              <DialogHeader className="flex-row items-center gap-4 pr-8">
                <span
                  aria-hidden
                  className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-lg font-extrabold text-primary-foreground uppercase"
                >
                  {view.name.trim().charAt(0)}
                </span>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <DialogTitle className="truncate font-heading text-lg font-extrabold">
                    {view.name}
                  </DialogTitle>
                  <DialogDescription className="flex flex-wrap items-center gap-2 text-xs">
                    {new Date(view.createdAt).toLocaleString()}
                    <StatusBadge isReplied={view.isReplied} />
                  </DialogDescription>
                </div>
              </DialogHeader>

              <div className="divide-y divide-border rounded-2xl border border-border">
                <a
                  href={`mailto:${view.email}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50"
                >
                  <MailIcon className="size-4 shrink-0 text-muted-foreground" />
                  <span className="truncate font-medium">{view.email}</span>
                </a>
                {view.phone ? (
                  <a
                    href={`tel:${view.phone}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50"
                  >
                    <PhoneIcon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="font-medium">{view.phone}</span>
                  </a>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  Message
                </p>
                <p className="max-h-64 overflow-y-auto rounded-2xl bg-muted/60 p-4 leading-relaxed break-words whitespace-pre-wrap">
                  {view.message}
                </p>
              </div>

              <DialogFooter>
                {view.isReplied ? null : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void markReplied(view.id)}
                  >
                    <CheckIcon data-icon="inline-start" />
                    Mark as replied
                  </Button>
                )}
                <a
                  href={`mailto:${view.email}?subject=${encodeURIComponent("Re: your message to ThinkFood")}`}
                  className={buttonVariants()}
                >
                  <MailIcon data-icon="inline-start" />
                  Reply by email
                </a>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title="Delete this message?"
        description="It will be permanently removed from the inbox. This cannot be undone."
        confirmLabel="Delete message"
        onConfirm={async () => {
          if (!deleting) return;
          const result = await deleteContactAction(deleting.id);
          if (!result.ok) {
            toast.add({
              title: "Message not deleted",
              description: result.error,
              type: "error",
            });
            return;
          }
          toast.add({ title: "Message deleted", type: "success" });
          await load();
        }}
      >
        {deleting ? (
          <div className="rounded-2xl border border-border bg-muted/40 p-4 text-sm">
            <p className="font-semibold">{deleting.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {deleting.email}
            </p>
            <p className="mt-2 line-clamp-2 text-muted-foreground">
              {deleting.message}
            </p>
          </div>
        ) : null}
      </DeleteConfirmDialog>
    </div>
  );
}
