"use client";

import * as React from "react";
import {
  getAdminSettingsAction,
  updateTaxPercentAction,
} from "@/actions/settings";
import { AccountSettingsCards } from "@/components/account/account-settings-cards";
import { AdminPageHeader, AdminPageSkeleton } from "@/components/admin";
import { toast } from "@/components/ui/toast";

export default function AdminSettingsPage() {
  const [taxPercent, setTaxPercent] = React.useState(15);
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
    })();
  }, []);

  if (loading) return <AdminPageSkeleton />;

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Settings"
        description="Profile, tax, sessions, and account controls."
      />
      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <AccountSettingsCards
        variant="admin"
        taxPercent={taxPercent}
        onTaxSave={async (next) => {
          const result = await updateTaxPercentAction({ taxPercent: next });
          toast.add({
            title: result.ok ? "Tax updated" : "Update failed",
            description: result.ok ? undefined : result.error,
            type: result.ok ? "success" : "error",
          });
          if (result.ok) setTaxPercent(result.data.taxPercent);
        }}
      />
    </div>
  );
}
