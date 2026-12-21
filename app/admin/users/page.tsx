"use client";

import * as React from "react";
import { listCustomersAction } from "@/actions/users";
import { AdminPageHeader } from "@/components/admin";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  totalOrders: number;
  totalItemsPurchased: number;
};

export default function AdminUsersPage() {
  const [items, setItems] = React.useState<CustomerRow[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      const result = await listCustomersAction({});
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setItems(result.data.items);
    })();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Users"
        description="Customers only (role USER). Admins are excluded."
      />
      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Items</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No customers yet.
                  </TableCell>
                </TableRow>
              ) : (
                items.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.phone ?? "—"}</TableCell>
                    <TableCell className="max-w-48 truncate">
                      {user.address ?? "—"}
                    </TableCell>
                    <TableCell>{user.totalOrders}</TableCell>
                    <TableCell>{user.totalItemsPurchased}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
