"use client";

import { PencilIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { deleteAdminAccountGuardAction } from "@/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { authClient, useSession } from "@/lib/auth-client";

type SessionRow = {
  id?: string;
  token: string;
  createdAt?: string | Date;
  ipAddress?: string | null;
  userAgent?: string | null;
};

type AccountRow = {
  id?: string;
  accountId?: string;
  providerId: string;
};

type AccountSettingsCardsProps = {
  variant: "admin" | "customer";
  taxPercent?: number;
  onTaxSave?: (taxPercent: number) => Promise<void>;
};

function Card({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-sm font-extrabold uppercase">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function AccountSettingsCards({
  variant,
  taxPercent = 15,
  onTaxSave,
}: AccountSettingsCardsProps) {
  const router = useRouter();
  const { data, refetch } = useSession();
  const user = data?.user;
  const [name, setName] = React.useState(user?.name ?? "");
  const [email, setEmail] = React.useState(user?.email ?? "");
  const [phone, setPhone] = React.useState(
    (user as { phoneNumber?: string | null } | undefined)?.phoneNumber ?? "",
  );
  const [otp, setOtp] = React.useState("");
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [sessions, setSessions] = React.useState<SessionRow[]>([]);
  const [accounts, setAccounts] = React.useState<AccountRow[]>([]);
  const [tax, setTax] = React.useState(String(taxPercent));
  const [taxEditing, setTaxEditing] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    if (!user) return;
    setName(user.name ?? "");
    setEmail(user.email ?? "");
    setPhone((user as { phoneNumber?: string | null }).phoneNumber ?? "");
  }, [user]);

  React.useEffect(() => {
    setTax(String(taxPercent));
  }, [taxPercent]);

  const loadMeta = React.useCallback(async () => {
    try {
      const [sessionResult, accountResult] = await Promise.all([
        authClient.listSessions(),
        authClient.listAccounts(),
      ]);
      if (sessionResult.data) {
        setSessions(sessionResult.data as SessionRow[]);
      }
      if (accountResult.data) {
        setAccounts(accountResult.data as AccountRow[]);
      }
    } catch (error) {
      console.error("[settings] loadMeta", error);
    }
  }, []);

  React.useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  const googleAccount = accounts.find(
    (account) => account.providerId === "google",
  );
  const googleLinked = Boolean(googleAccount);

  async function saveName() {
    setPending(true);
    const result = await authClient.updateUser({ name: name.trim() });
    setPending(false);
    toast.add({
      title: result.error ? "Update failed" : "Name updated",
      description: result.error?.message,
      type: result.error ? "error" : "success",
    });
    if (!result.error) refetch();
  }

  async function saveEmail() {
    setPending(true);
    const result = await authClient.changeEmail({
      newEmail: email.trim(),
      callbackURL: variant === "admin" ? "/admin/settings" : "/users",
    });
    setPending(false);
    toast.add({
      title: result.error ? "Email change failed" : "Check your email",
      description: result.error?.message ?? "A confirmation link was sent.",
      type: result.error ? "error" : "success",
    });
  }

  async function sendPhoneOtp() {
    setPending(true);
    const result = await authClient.phoneNumber.sendOtp({
      phoneNumber: phone.trim(),
    });
    setPending(false);
    toast.add({
      title: result.error ? "OTP failed" : "OTP sent",
      description:
        result.error?.message ?? "Check the server console for the stub code.",
      type: result.error ? "error" : "success",
    });
  }

  async function verifyPhone() {
    setPending(true);
    const result = await authClient.phoneNumber.verify({
      phoneNumber: phone.trim(),
      code: otp.trim(),
      updatePhoneNumber: true,
    });
    setPending(false);
    toast.add({
      title: result.error ? "Verify failed" : "Phone updated",
      description: result.error?.message,
      type: result.error ? "error" : "success",
    });
    if (!result.error) {
      setOtp("");
      refetch();
    }
  }

  async function savePassword() {
    setPending(true);
    const result = await authClient.changePassword({
      currentPassword,
      newPassword,
    });
    setPending(false);
    toast.add({
      title: result.error ? "Password failed" : "Password updated",
      description: result.error?.message,
      type: result.error ? "error" : "success",
    });
    if (!result.error) {
      setCurrentPassword("");
      setNewPassword("");
    }
  }

  async function toggleGoogle() {
    setPending(true);
    const result = googleLinked
      ? await authClient.unlinkAccount({
          accountId: googleAccount?.id ?? "",
        })
      : await authClient.linkSocial({
          provider: "google",
          callbackURL: variant === "admin" ? "/admin/settings" : "/users",
        });
    setPending(false);
    if (result.error) {
      toast.add({
        title: "Google account failed",
        description: result.error.message,
        type: "error",
      });
      return;
    }
    if (!googleLinked) return;
    toast.add({ title: "Google unlinked", type: "success" });
    await loadMeta();
  }

  async function revoke(token: string) {
    const result = await authClient.revokeSession({ token });
    toast.add({
      title: result.error ? "Revoke failed" : "Session revoked",
      description: result.error?.message,
      type: result.error ? "error" : "success",
    });
    await loadMeta();
  }

  async function deleteAccount() {
    if (variant === "admin") {
      const guard = await deleteAdminAccountGuardAction();
      if (!guard.ok) {
        toast.add({
          title: "Cannot delete",
          description: guard.error,
          type: "error",
        });
        return;
      }
    }
    const result = await authClient.deleteUser();
    if (result.error) {
      toast.add({
        title: "Delete failed",
        description: result.error.message,
        type: "error",
      });
      return;
    }
    toast.add({ title: "Account deleted", type: "success" });
    router.push("/");
  }

  const left = (
    <div className="flex flex-col gap-4">
      <Card title="Name" description="This is how you appear on orders.">
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-name">Full name</Label>
          <Input
            id="settings-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="h-10 rounded-2xl"
          />
          <Button
            type="button"
            className="mt-2 w-fit font-heading text-xs font-extrabold uppercase"
            disabled={pending}
            onClick={() => void saveName()}
          >
            Save name
          </Button>
        </div>
      </Card>

      <Card
        title="Email"
        description="Changing email sends a confirmation link."
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-email">Email</Label>
          <Input
            id="settings-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-10 rounded-2xl"
          />
          <Button
            type="button"
            className="mt-2 w-fit font-heading text-xs font-extrabold uppercase"
            disabled={pending}
            onClick={() => void saveEmail()}
          >
            Update email
          </Button>
        </div>
      </Card>

      {variant === "admin" ? (
        <Card title="Phone" description="Verify with a one-time code.">
          <div className="flex flex-col gap-2">
            <Label htmlFor="settings-phone">Phone</Label>
            <Input
              id="settings-phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="h-10 rounded-2xl"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => void sendPhoneOtp()}
              >
                Send OTP
              </Button>
            </div>
            <Label htmlFor="settings-otp">OTP</Label>
            <Input
              id="settings-otp"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              className="h-10 rounded-2xl"
            />
            <Button
              type="button"
              className="w-fit font-heading text-xs font-extrabold uppercase"
              disabled={pending}
              onClick={() => void verifyPhone()}
            >
              Verify phone
            </Button>
          </div>
        </Card>
      ) : null}

      <Card title="Password">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="settings-current-password">Current password</Label>
            <Input
              id="settings-current-password"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="h-10 rounded-2xl"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="settings-new-password">New password</Label>
            <Input
              id="settings-new-password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="h-10 rounded-2xl"
            />
          </div>
          <Button
            type="button"
            className="w-fit font-heading text-xs font-extrabold uppercase"
            disabled={pending}
            onClick={() => void savePassword()}
          >
            Change password
          </Button>
        </div>
      </Card>

      <Card
        title="Linked accounts"
        description={
          googleLinked ? "Google is connected." : "Google is not connected."
        }
      >
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => void toggleGoogle()}
        >
          {googleLinked ? "Unlink Google" : "Link Google"}
        </Button>
      </Card>
    </div>
  );

  const right = (
    <div className="flex flex-col gap-4">
      {variant === "admin" ? (
        <Card
          title="Tax"
          description="Applied to the discounted items subtotal at checkout."
          action={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Edit tax percentage"
              onClick={() => setTaxEditing((value) => !value)}
            >
              <PencilIcon className="size-4" />
            </Button>
          }
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="settings-tax">Tax percentage</Label>
            <Input
              id="settings-tax"
              type="number"
              min={0}
              max={100}
              value={tax}
              disabled={!taxEditing}
              onChange={(event) => setTax(event.target.value)}
              className="h-10 rounded-2xl"
            />
            {taxEditing ? (
              <Button
                type="button"
                className="w-fit font-heading text-xs font-extrabold uppercase"
                onClick={() => {
                  void (async () => {
                    await onTaxSave?.(Number(tax));
                    setTaxEditing(false);
                  })();
                }}
              >
                Save tax
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                {taxPercent}% GST / tax
              </p>
            )}
          </div>
        </Card>
      ) : null}

      <Card title="Sessions" description="Revoke devices you no longer use.">
        <ul className="flex flex-col gap-2">
          {sessions.length === 0 ? (
            <li className="text-sm text-muted-foreground">
              No sessions listed.
            </li>
          ) : (
            sessions.map((session) => (
              <li
                key={session.token}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {session.userAgent || "Unknown device"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {session.ipAddress || "Unknown IP"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void revoke(session.token)}
                >
                  Revoke
                </Button>
              </li>
            ))
          )}
        </ul>
      </Card>

      <Card
        title="Delete account"
        description="This permanently removes your ThinkFood login."
      >
        <Button
          type="button"
          variant="destructive"
          onClick={() => void deleteAccount()}
        >
          Delete account
        </Button>
      </Card>
    </div>
  );

  if (variant === "customer") {
    return (
      <div className="flex flex-col gap-4">
        {left}
        {right}
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {left}
      {right}
    </div>
  );
}
