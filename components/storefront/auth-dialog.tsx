"use client";

import { LogInIcon } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { useAuth } from "@/components/storefront/providers/auth-provider";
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
import { toast } from "@/components/ui/toast";
import { accountNav } from "@/config/navigation";
import { authClient } from "@/lib/auth-client";

type Mode = "signin" | "signup";

export function AuthDialog() {
  const { isOpen, setOpen, isAuthenticated, user, logout, refresh } = useAuth();
  const [mode, setMode] = React.useState<Mode>("signin");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "signup") {
        const { error } = await authClient.signUp.email({
          email,
          password,
          name: name || email.split("@")[0],
        });
        if (error) throw new Error(error.message);
        toast.add({
          title: "Account created",
          description: "Check your email to verify when mail is configured.",
          type: "success",
        });
      } else if (phone.trim() && !email.trim()) {
        const { error } = await authClient.signIn.phoneNumber({
          phoneNumber: phone.trim(),
          password,
        });
        if (error) throw new Error(error.message);
      } else {
        const { error } = await authClient.signIn.email({
          email,
          password,
        });
        if (error) throw new Error(error.message);
      }
      refresh();
      setOpen(false);
    } catch (error) {
      toast.add({
        title: "Auth failed",
        description: error instanceof Error ? error.message : "Try again",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-extrabold uppercase">
            {isAuthenticated
              ? "You are signed in"
              : mode === "signup"
                ? "Register"
                : "Login"}
          </DialogTitle>
          <DialogDescription>
            {isAuthenticated
              ? `Signed in as ${user?.email}`
              : "Email + password, phone + password, or Google."}
          </DialogDescription>
        </DialogHeader>

        {isAuthenticated ? (
          <div className="flex flex-col gap-3">
            <Button
              render={<Link href={accountNav[0].href} />}
              className="h-11 font-heading font-bold uppercase"
              onClick={() => setOpen(false)}
            >
              View Orders
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                await logout();
                setOpen(false);
              }}
            >
              Sign out
            </Button>
          </div>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {mode === "signup" ? (
              <div className="flex flex-col gap-2">
                <Label htmlFor="auth-name">Name</Label>
                <Input
                  id="auth-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10"
                  required
                />
              </div>
            ) : null}
            <div className="flex flex-col gap-2">
              <Label htmlFor="auth-email">Email</Label>
              <Input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="h-10"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="auth-phone">
                Phone (optional for phone login)
              </Label>
              <Input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 3xx xxxxxxx"
                autoComplete="tel"
                className="h-10"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="auth-password">Password</Label>
              <Input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                className="h-10"
                required
                minLength={8}
              />
            </div>
            <DialogFooter className="gap-2 sm:flex-col">
              <Button
                type="submit"
                className="h-11 w-full font-heading font-extrabold uppercase"
                disabled={submitting}
              >
                <LogInIcon data-icon="inline-start" />
                {mode === "signup" ? "Create account" : "Sign in"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full"
                onClick={handleGoogle}
              >
                Continue with Google
              </Button>
              <button
                type="button"
                className="text-sm text-muted-foreground underline-offset-2 hover:underline"
                onClick={() =>
                  setMode((current) =>
                    current === "signin" ? "signup" : "signin",
                  )
                }
              >
                {mode === "signin"
                  ? "Need an account? Register"
                  : "Have an account? Sign in"}
              </button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
