"use client";

import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { resetPassword } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-messages";

export function ResetPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [pending, setPending] = React.useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!token) {
      toast.add({
        title: "Reset link missing",
        description: "Open the link from your email, or request a new one.",
        type: "error",
      });
      return;
    }
    if (password.length < 8) {
      toast.add({
        title: "Password too short",
        description: "Password must be at least 8 characters.",
        type: "error",
      });
      return;
    }
    if (password !== confirm) {
      toast.add({
        title: "Passwords do not match",
        description: "Enter the same password in both fields.",
        type: "error",
      });
      return;
    }

    setPending(true);
    const { error } = await resetPassword({ newPassword: password, token });
    setPending(false);
    if (error) {
      toast.add({
        title: "Password not reset",
        description: authErrorMessage(
          error,
          "This reset link is invalid or has expired. Request a new one.",
        ),
        type: "error",
      });
      return;
    }
    toast.add({
      title: "Password updated",
      description: "Sign in with your new password.",
      type: "success",
    });
    router.replace("/?auth=login");
  }

  if (!token) {
    return (
      <div className="rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
        <h1 className="font-heading text-2xl font-extrabold">Reset password</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          This page needs the link from your reset email. Request a new link
          from Sign In if this one expired.
        </p>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-sm"
      onSubmit={handleSubmit}
    >
      <div>
        <h1 className="font-heading text-2xl font-extrabold">Reset password</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose a new password, then sign in again.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="reset-password">New password</Label>
        <Input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-11"
          minLength={8}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="reset-confirm">Confirm password</Label>
        <Input
          id="reset-confirm"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          className="h-11"
          minLength={8}
          required
        />
      </div>
      <Button
        type="submit"
        className="h-11 font-heading font-extrabold"
        disabled={pending}
      >
        {pending ? "Saving…" : "Update password"}
      </Button>
    </form>
  );
}
