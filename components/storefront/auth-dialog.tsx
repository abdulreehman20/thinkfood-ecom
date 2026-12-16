"use client";

import { LogInIcon } from "lucide-react";
import Link from "next/link";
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
import { accountNav } from "@/config/navigation";

export function AuthDialog() {
  const { isOpen, setOpen, isAuthenticated, demoLogin, logout } = useAuth();

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-extrabold uppercase">
            {isAuthenticated ? "You are signed in" : "Login / Register"}
          </DialogTitle>
          <DialogDescription>
            {isAuthenticated
              ? "Demo session active. Real auth lands in a later step."
              : "Demo auth only — use Demo Login to unlock Orders."}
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
            <Button variant="outline" onClick={logout}>
              Sign out
            </Button>
          </div>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              demoLogin();
            }}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="auth-email">Email</Label>
              <Input
                id="auth-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="h-10"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="auth-phone">Phone</Label>
              <Input
                id="auth-phone"
                type="tel"
                placeholder="03xx xxxxxxx"
                autoComplete="tel"
                className="h-10"
              />
            </div>
            <DialogFooter className="gap-2 sm:flex-col">
              <Button
                type="submit"
                className="h-11 w-full font-heading font-extrabold uppercase"
              >
                <LogInIcon data-icon="inline-start" />
                Demo Login
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
