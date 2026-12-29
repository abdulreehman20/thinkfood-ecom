"use client";

import { formatDistanceToNow } from "date-fns";
import {
  EyeIcon,
  EyeOffIcon,
  LaptopIcon,
  PencilIcon,
  SmartphoneIcon,
  Trash2Icon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { deleteAccountAction, updatePhoneAction } from "@/actions/auth";
import { deleteAdminAccountGuardAction } from "@/actions/settings";
import { EmailOtpFields } from "@/components/auth/email-otp-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/components/ui/toast";
import {
  authClient,
  requestPasswordReset,
  useSession,
} from "@/lib/auth-client";
import { parseUserAgent } from "@/lib/parse-user-agent";
import { cn } from "@/lib/utils";

function PasswordField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = React.useState(false);
  const [locked, setLocked] = React.useState(true);

  React.useEffect(() => {
    if (!value) setLocked(true);
  }, [value]);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          autoComplete="new-password"
          readOnly={locked}
          onFocus={() => setLocked(false)}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 rounded-2xl pr-10"
        />
        <button
          type="button"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <EyeOffIcon className="size-4" />
          ) : (
            <EyeIcon className="size-4" />
          )}
        </button>
      </div>
    </div>
  );
}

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

const settingsActionClass =
  "bg-brand-black text-white hover:bg-brand-black/90 hover:text-white";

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
          <h2 className="font-heading text-sm font-extrabold">{title}</h2>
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
  const currentToken = data?.session?.token;
  const currentSessionId = data?.session?.id;
  const [name, setName] = React.useState(user?.name ?? "");
  const [email, setEmail] = React.useState(user?.email ?? "");
  const [phone, setPhone] = React.useState(
    (user as { phoneNumber?: string | null } | undefined)?.phoneNumber ?? "",
  );
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [sessions, setSessions] = React.useState<SessionRow[]>([]);
  const [accounts, setAccounts] = React.useState<AccountRow[]>([]);
  const [tax, setTax] = React.useState(String(taxPercent));
  const [taxEditing, setTaxEditing] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [emailOtp, setEmailOtp] = React.useState("");
  const [pendingEmail, setPendingEmail] = React.useState("");
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleteProgress, setDeleteProgress] = React.useState(0);
  const [deleting, setDeleting] = React.useState(false);
  const [deleted, setDeleted] = React.useState(false);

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
      title: result.error ? "Name not saved" : "Name updated",
      description: result.error?.message,
      type: result.error ? "error" : "success",
    });
    if (!result.error) refetch();
  }

  async function saveEmail() {
    const nextEmail = email.trim();
    if (!nextEmail || nextEmail === user?.email) {
      toast.add({
        title: "Enter a new email",
        type: "error",
      });
      return;
    }
    setPending(true);
    const result = await authClient.emailOtp.requestEmailChange({
      newEmail: nextEmail,
    });
    setPending(false);
    if (result.error) {
      toast.add({
        title: "Email not changed",
        description: result.error.message,
        type: "error",
      });
      return;
    }
    setPendingEmail(nextEmail);
    setEmailOtp("");
    toast.add({
      title: "Check your email",
      description: "Enter the verification code sent to the new address.",
      type: "success",
    });
  }

  async function confirmEmail() {
    setPending(true);
    const result = await authClient.emailOtp.changeEmail({
      newEmail: pendingEmail,
      otp: emailOtp.trim(),
    });
    setPending(false);
    toast.add({
      title: result.error ? "Email not verified" : "Email updated",
      description: result.error?.message,
      type: result.error ? "error" : "success",
    });
    if (!result.error) {
      setPendingEmail("");
      setEmailOtp("");
      refetch();
    }
  }

  async function savePhone() {
    setPending(true);
    const result = await updatePhoneAction({ phoneNumber: phone.trim() });
    setPending(false);
    toast.add({
      title: result.ok ? "Phone updated" : "Phone not saved",
      description: result.ok ? undefined : result.error,
      type: result.ok ? "success" : "error",
    });
    if (result.ok) refetch();
  }

  async function savePassword() {
    setPending(true);
    const result = await authClient.changePassword({
      currentPassword,
      newPassword,
    });
    setPending(false);
    toast.add({
      title: result.error ? "Password not changed" : "Password updated",
      description: result.error?.message,
      type: result.error ? "error" : "success",
    });
    if (!result.error) {
      setCurrentPassword("");
      setNewPassword("");
    }
  }

  async function sendResetLink() {
    const nextEmail = user?.email?.trim();
    if (!nextEmail) {
      toast.add({ title: "No email on this account", type: "error" });
      return;
    }
    setPending(true);
    const { error } = await requestPasswordReset({
      email: nextEmail,
      redirectTo: "/reset-password",
    });
    setPending(false);
    if (
      error &&
      !/not found|no user|doesn't exist/i.test(error.message ?? "")
    ) {
      toast.add({
        title: "Reset link not sent",
        description: error.message,
        type: "error",
      });
      return;
    }
    toast.add({
      title: "Check your email",
      description:
        "If an account exists for that address, we sent a reset link.",
      type: "success",
    });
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
        title: "Google account not updated",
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
      title: result.error ? "Session not revoked" : "Session revoked",
      description: result.error?.message,
      type: result.error ? "error" : "success",
    });
    await loadMeta();
  }

  async function signOutCurrent() {
    await authClient.signOut();
    router.push("/");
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
    setDeleting(true);
    setDeleted(false);
    setDeleteProgress(20);
    const result = await deleteAccountAction();
    if (!result.ok) {
      setDeleting(false);
      setDeleteProgress(0);
      toast.add({
        title: "Account not deleted",
        description: result.error,
        type: "error",
      });
      return;
    }
    setDeleteProgress(100);
    setDeleted(true);
    toast.add({ title: "Your account is deleted", type: "success" });
    window.setTimeout(() => {
      void authClient.signOut().finally(() => {
        router.push("/");
      });
    }, 700);
  }

  const left = (
    <div className="flex flex-col gap-4">
      <Card title="Name" description="This is how you appear on orders.">
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-name">Full Name</Label>
          <Input
            id="settings-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="h-10 rounded-2xl"
          />
          <Button
            type="button"
            className={cn(
              "mt-2 w-fit font-heading text-xs font-extrabold",
              settingsActionClass,
            )}
            disabled={pending}
            onClick={() => void saveName()}
          >
            Change
          </Button>
        </div>
      </Card>

      <Card
        title="Email"
        description="Changing email sends a verification code."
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
          {pendingEmail ? (
            <>
              <EmailOtpFields
                id="settings-email-otp"
                value={emailOtp}
                onChange={setEmailOtp}
                email={pendingEmail}
              />
              <Button
                type="button"
                className={cn(
                  "mt-2 w-fit font-heading text-xs font-extrabold",
                  settingsActionClass,
                )}
                disabled={pending || emailOtp.trim().length !== 6}
                onClick={() => void confirmEmail()}
              >
                Verify
              </Button>
            </>
          ) : (
            <Button
              type="button"
              className={cn(
                "mt-2 w-fit font-heading text-xs font-extrabold",
                settingsActionClass,
              )}
              disabled={pending}
              onClick={() => void saveEmail()}
            >
              Update
            </Button>
          )}
        </div>
      </Card>

      {variant === "customer" ? (
        <Card
          title="Phone"
          description="Use this number to sign in. No code is required."
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="settings-phone">Phone</Label>
            <Input
              id="settings-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Enter your phone"
              className="h-10 rounded-2xl"
            />
            <Button
              type="button"
              className={cn(
                "mt-2 w-fit font-heading text-xs font-extrabold",
                settingsActionClass,
              )}
              disabled={pending}
              onClick={() => void savePhone()}
            >
              Update
            </Button>
          </div>
        </Card>
      ) : null}

      <Card title="Password">
        <div className="flex flex-col gap-3">
          <PasswordField
            id="settings-current-password"
            label="Current Password"
            value={currentPassword}
            onChange={setCurrentPassword}
          />
          <button
            type="button"
            className="w-fit text-left text-xs font-semibold text-foreground underline-offset-2 hover:underline"
            disabled={pending}
            onClick={() => void sendResetLink()}
          >
            Forgot password?
          </button>
          <PasswordField
            id="settings-new-password"
            label="New Password"
            value={newPassword}
            onChange={setNewPassword}
          />
          <Button
            type="button"
            className={cn(
              "w-fit font-heading text-xs font-extrabold",
              settingsActionClass,
            )}
            disabled={pending}
            onClick={() => void savePassword()}
          >
            Change
          </Button>
        </div>
      </Card>

      <Card
        title="Linked Accounts"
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
            <Label htmlFor="settings-tax">Tax Percentage</Label>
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
                className={cn(
                  "w-fit font-heading text-xs font-extrabold",
                  settingsActionClass,
                )}
                onClick={() => {
                  void (async () => {
                    await onTaxSave?.(Number(tax));
                    setTaxEditing(false);
                  })();
                }}
              >
                Save Tax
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
            sessions.map((session) => {
              const parsed = parseUserAgent(session.userAgent);
              const isCurrent = Boolean(
                (currentToken && session.token === currentToken) ||
                  (currentSessionId && session.id === currentSessionId),
              );
              const DeviceIcon = parsed.mobile ? SmartphoneIcon : LaptopIcon;
              return (
                <li
                  key={session.token}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
                      <DeviceIcon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {parsed.label}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {isCurrent
                          ? "Current session"
                          : session.createdAt
                            ? formatDistanceToNow(new Date(session.createdAt), {
                                addSuffix: true,
                              })
                            : "Unknown time"}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      void (isCurrent
                        ? signOutCurrent()
                        : revoke(session.token))
                    }
                  >
                    {isCurrent ? "Sign Out" : "Revoke"}
                  </Button>
                </li>
              );
            })
          )}
        </ul>
      </Card>

      <Card
        title="Delete Account"
        description="This permanently removes your ThinkFood login."
      >
        <Button
          type="button"
          variant="destructive"
          onClick={() => {
            setDeleteProgress(0);
            setDeleted(false);
            setDeleting(false);
            setDeleteOpen(true);
          }}
        >
          Delete Account
        </Button>
      </Card>
    </div>
  );

  const deleteDialog = (
    <Dialog
      open={deleteOpen}
      onOpenChange={(open) => {
        if (deleting) return;
        setDeleteOpen(open);
      }}
    >
      <DialogContent className="sm:max-w-md" showCloseButton={!deleting}>
        <DialogHeader>
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Trash2Icon className="size-5" />
          </div>
          <DialogTitle className="font-heading text-lg font-extrabold">
            Delete account
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete your account? Your login will be
            removed. Past orders stay on file.
          </DialogDescription>
        </DialogHeader>
        {deleting || deleted ? (
          <div className="flex flex-col gap-2">
            <Progress value={deleteProgress} />
            <p className="text-sm text-muted-foreground">
              {deleted
                ? "100% — your account is deleted."
                : "Deleting your account…"}
            </p>
          </div>
        ) : null}
        {deleted ? null : (
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={deleting}
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-full"
              disabled={deleting}
              onClick={() => void deleteAccount()}
            >
              Delete
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );

  if (variant === "customer") {
    return (
      <div className="flex flex-col gap-4">
        {left}
        {right}
        {deleteDialog}
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {left}
      {right}
      {deleteDialog}
    </div>
  );
}
