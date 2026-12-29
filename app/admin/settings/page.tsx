"use client";

import * as React from "react";
import {
  getAdminSettingsAction,
  updateRestaurantOpenAction,
  updateTaxPercentAction,
} from "@/actions/settings";
import { AccountSettingsCards } from "@/components/account/account-settings-cards";
import { AdminPageHeader, AdminPageSkeleton } from "@/components/admin";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

export default function AdminSettingsPage() {
  const [taxPercent, setTaxPercent] = React.useState(15);
  const [isOpen, setIsOpen] = React.useState(true);
  const [savingOpen, setSavingOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      const result = await getAdminSettingsAction();
      setLoading(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setTaxPercent(result.data.taxPercent);
      setIsOpen(result.data.isOpen);
    })();
  }, []);

  async function saveOpen(next: boolean) {
    setSavingOpen(true);
    setIsOpen(next);
    const result = await updateRestaurantOpenAction({ isOpen: next });
    setSavingOpen(false);
    toast.add({
      title: result.ok
        ? next
          ? "Restaurant opened"
          : "Restaurant closed"
        : "Status not saved",
      description: result.ok ? undefined : result.error,
      type: result.ok ? "success" : "error",
    });
    if (!result.ok) setIsOpen(!next);
    else setIsOpen(result.data.isOpen);
  }

  if (loading) return <AdminPageSkeleton />;

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Settings"
        description="Restaurant status, profile, tax, sessions, and account controls."
      />
      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-sm font-extrabold">Restaurant</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {isOpen
                ? "Open. Customers can place orders."
                : "Closed. Customers can browse, but Place Order is blocked."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold tracking-wide uppercase">
              {isOpen ? "Open" : "Closed"}
            </span>
            <Switch
              checked={isOpen}
              disabled={savingOpen}
              onCheckedChange={(checked) => void saveOpen(Boolean(checked))}
              aria-label={isOpen ? "Close restaurant" : "Open restaurant"}
            />
          </div>
        </div>
      </section>
      <AccountSettingsCards
        variant="admin"
        taxPercent={taxPercent}
        onTaxSave={async (next) => {
          const result = await updateTaxPercentAction({ taxPercent: next });
          toast.add({
            title: result.ok ? "Tax updated" : "Tax not saved",
            description: result.ok ? undefined : result.error,
            type: result.ok ? "success" : "error",
          });
          if (result.ok) setTaxPercent(result.data.taxPercent);
        }}
      />
    </div>
  );
}
