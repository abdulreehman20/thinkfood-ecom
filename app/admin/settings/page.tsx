"use client";

import * as React from "react";
import {
  changeAdminPasswordAction,
  getAdminSettingsAction,
  revokeOtherSessionsAction,
  updateAdminNameAction,
} from "@/actions/settings";
import { AdminPageHeader } from "@/components/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";

export default function AdminSettingsPage() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [sessionCount, setSessionCount] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void (async () => {
      const result = await getAdminSettingsAction();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setName(result.data.user.name);
      setEmail(result.data.user.email);
      setSessionCount(
        Array.isArray(result.data.sessions) ? result.data.sessions.length : 0,
      );
    })();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Settings"
        description="Admin profile, password, and session controls."
      />

      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <section className="max-w-xl rounded-2xl border border-border bg-card p-5">
        <h2 className="font-heading text-sm font-extrabold uppercase">Profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">{email}</p>
        <div className="mt-4 flex flex-col gap-2">
          <Label htmlFor="admin-name">Name</Label>
          <Input
            id="admin-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 rounded-2xl"
          />
          <Button
            type="button"
            className="mt-2 w-fit font-heading text-xs font-extrabold uppercase"
            onClick={async () => {
              const result = await updateAdminNameAction({ name });
              toast.add({
                title: result.ok ? "Name updated" : "Update failed",
                description: result.ok ? undefined : result.error,
                type: result.ok ? "success" : "error",
              });
            }}
          >
            Save name
          </Button>
        </div>
      </section>

      <section className="max-w-xl rounded-2xl border border-border bg-card p-5">
        <h2 className="font-heading text-sm font-extrabold uppercase">
          Password
        </h2>
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="current-password">Current password</Label>
            <Input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-10 rounded-2xl"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-10 rounded-2xl"
            />
          </div>
          <Button
            type="button"
            className="w-fit font-heading text-xs font-extrabold uppercase"
            onClick={async () => {
              const result = await changeAdminPasswordAction({
                currentPassword,
                newPassword,
              });
              toast.add({
                title: result.ok ? "Password updated" : "Update failed",
                description: result.ok ? undefined : result.error,
                type: result.ok ? "success" : "error",
              });
              if (result.ok) {
                setCurrentPassword("");
                setNewPassword("");
              }
            }}
          >
            Change password
          </Button>
        </div>
      </section>

      <section className="max-w-xl rounded-2xl border border-border bg-card p-5">
        <h2 className="font-heading text-sm font-extrabold uppercase">
          Sessions
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Active sessions: {sessionCount}
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4 font-heading text-xs font-extrabold uppercase"
          onClick={async () => {
            const result = await revokeOtherSessionsAction();
            toast.add({
              title: result.ok ? "Other sessions revoked" : "Failed",
              description: result.ok ? undefined : result.error,
              type: result.ok ? "success" : "error",
            });
          }}
        >
          Revoke other sessions
        </Button>
      </section>
    </div>
  );
}
