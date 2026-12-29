"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { ensurePhoneAvailableAction, updatePhoneAction } from "@/actions/auth";
import { EmailOtpFields } from "@/components/auth/email-otp-fields";
import { useAuth } from "@/components/storefront/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { accountNav } from "@/config/navigation";
import { authClient, requestPasswordReset } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-messages";
import { normalizePhone } from "@/lib/phone";
import { signUpSchema } from "@/validations/auth";

type Mode = "signin" | "signup" | "forgot";

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <title>Google</title>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function authReturnPath() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\")) {
    return next;
  }
  return window.location.pathname || "/";
}

export function AuthDialog() {
  const router = useRouter();
  const { isOpen, setOpen, isAuthenticated, user, logout, refresh } = useAuth();
  const [mode, setMode] = React.useState<Mode>("signin");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [otp, setOtp] = React.useState("");
  const [awaitingOtp, setAwaitingOtp] = React.useState(false);
  const [pendingPhone, setPendingPhone] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  function resetFields() {
    setEmail("");
    setPassword("");
    setName("");
    setPhone("");
    setOtp("");
    setAwaitingOtp(false);
    setPendingPhone("");
    setShowPassword(false);
  }

  React.useEffect(() => {
    if (isOpen) return;
    setEmail("");
    setPassword("");
    setName("");
    setPhone("");
    setOtp("");
    setAwaitingOtp(false);
    setPendingPhone("");
    setShowPassword(false);
    setMode("signin");
  }, [isOpen]);

  async function finishVerifiedSignup() {
    if (pendingPhone) {
      const attached = await updatePhoneAction({ phoneNumber: pendingPhone });
      if (!attached.ok) throw new Error(attached.error);
    }
    toast.add({
      title: pendingPhone ? "Account created" : "Email verified",
      type: "success",
    });
    refresh();
    resetFields();
    setOpen(false);
    const next = new URLSearchParams(window.location.search).get("next");
    if (
      next?.startsWith("/") &&
      !next.startsWith("//") &&
      !next.includes("\\")
    ) {
      router.push(next);
    }
  }

  async function verifyOtp() {
    const { error } = await authClient.emailOtp.verifyEmail({
      email: email.trim(),
      otp: otp.trim(),
    });
    if (error) {
      throw new Error(
        authErrorMessage(
          error,
          "That code is incorrect. Check it and try again.",
        ),
      );
    }
    await finishVerifiedSignup();
  }

  async function signInWithPhone(phoneNumber: string) {
    const normalized = normalizePhone(phoneNumber);
    let result = await authClient.signIn.phoneNumber({
      phoneNumber: normalized,
      password,
    });
    if (result.error && normalized !== phoneNumber.trim()) {
      result = await authClient.signIn.phoneNumber({
        phoneNumber: phoneNumber.trim(),
        password,
      });
    }
    if (result.error) {
      throw new Error(
        authErrorMessage(result.error, "Incorrect email, phone, or password."),
      );
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (awaitingOtp) {
        await verifyOtp();
        return;
      }
      if (mode === "forgot") {
        const nextEmail = email.trim();
        if (!nextEmail) throw new Error("Enter the email for your account.");
        const { error } = await requestPasswordReset({
          email: nextEmail,
          redirectTo: "/reset-password",
        });
        if (
          error &&
          !/not found|no user|doesn't exist/i.test(error.message ?? "")
        ) {
          throw new Error(
            authErrorMessage(
              error,
              "We could not send a reset link. Try again.",
            ),
          );
        }
        toast.add({
          title: "Check your email",
          description:
            "If an account exists for that address, we sent a reset link.",
          type: "success",
        });
        setMode("signin");
        return;
      }
      if (mode === "signup") {
        const parsed = signUpSchema.safeParse({
          name: name.trim(),
          email: email.trim(),
          phoneNumber: phone.trim(),
          password,
        });
        if (!parsed.success) {
          throw new Error(
            parsed.error.issues[0]?.message ?? "Check your details",
          );
        }
        if (parsed.data.phoneNumber) {
          const available = await ensurePhoneAvailableAction(
            parsed.data.phoneNumber,
          );
          if (!available.ok) throw new Error(available.error);
        }
        const { error } = await authClient.signUp.email({
          email: parsed.data.email,
          password: parsed.data.password,
          name: parsed.data.name,
        });
        if (error) {
          throw new Error(
            authErrorMessage(error, "We could not create your account."),
          );
        }
        setPendingPhone(parsed.data.phoneNumber);
        setAwaitingOtp(true);
        toast.add({
          title: "Check your email",
          description:
            "Enter the verification code to finish creating your account.",
          type: "success",
        });
        return;
      } else if (email.trim()) {
        const { error } = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (error) {
          if (
            error.code === "EMAIL_NOT_VERIFIED" ||
            /verif/i.test(error.message ?? "")
          ) {
            setAwaitingOtp(true);
            toast.add({
              title: "Verify your email",
              description: "Enter the code sent to your email.",
              type: "error",
            });
            return;
          }
          throw new Error(
            authErrorMessage(error, "Incorrect email, phone, or password."),
          );
        }
      } else if (phone.trim()) {
        await signInWithPhone(phone);
      } else {
        throw new Error("Enter your email or phone number to sign in.");
      }
      refresh();
      resetFields();
      setOpen(false);
      const next = new URLSearchParams(window.location.search).get("next");
      if (
        next?.startsWith("/") &&
        !next.startsWith("//") &&
        !next.includes("\\")
      ) {
        router.push(next);
      }
    } catch (error) {
      toast.add({
        title:
          mode === "forgot"
            ? "Reset link not sent"
            : mode === "signup"
              ? "Could not create account"
              : awaitingOtp
                ? "Could not verify email"
                : "Could not sign in",
        description:
          error instanceof Error
            ? error.message
            : "Please check your details and try again.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: authReturnPath(),
    });
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setOpen(open);
        if (!open) {
          resetFields();
          setMode("signin");
        }
      }}
    >
      <DialogContent className="sm:max-w-md" showCloseButton>
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-extrabold">
            {isAuthenticated
              ? "You are signed in"
              : mode === "signup"
                ? "Sign Up"
                : mode === "forgot"
                  ? "Forgot password"
                  : "Sign In"}
          </DialogTitle>
          {isAuthenticated ? (
            <DialogDescription>{`Signed in as ${user?.email}`}</DialogDescription>
          ) : (
            <DialogDescription className="sr-only">
              {mode === "signup"
                ? "Create an account with name, email, phone, and password."
                : mode === "forgot"
                  ? "Enter your email and we will send a reset link."
                  : "Sign in with email or phone and password, or continue with Google."}
            </DialogDescription>
          )}
        </DialogHeader>

        {isAuthenticated ? (
          <div className="flex flex-col gap-3">
            <Button
              render={<Link href={accountNav[0].href} />}
              className="h-11 font-heading font-bold"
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
              Sign Out
            </Button>
          </div>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {awaitingOtp ? (
              <>
                <EmailOtpFields
                  id="auth-otp"
                  value={otp}
                  onChange={setOtp}
                  email={email.trim()}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => {
                    void (async () => {
                      const { error } =
                        await authClient.emailOtp.sendVerificationOtp({
                          email: email.trim(),
                          type: "email-verification",
                        });
                      toast.add({
                        title: error ? "Could not resend" : "Code sent",
                        description: error
                          ? authErrorMessage(
                              error,
                              "We could not send a new code. Try again.",
                            )
                          : undefined,
                        type: error ? "error" : "success",
                      });
                    })();
                  }}
                >
                  Resend
                </Button>
              </>
            ) : mode === "forgot" ? (
              <div className="flex flex-col gap-2">
                <Label htmlFor="auth-email">Email</Label>
                <Input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  className="h-11"
                  required
                />
              </div>
            ) : (
              <>
                {mode === "signup" ? (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="auth-name">Name</Label>
                    <Input
                      id="auth-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      autoComplete="name"
                      className="h-11"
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
                    placeholder="Enter your email"
                    autoComplete="email"
                    className="h-11"
                    required={mode === "signup"}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="auth-phone">Phone (Optional)</Label>
                  <Input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone"
                    autoComplete="tel"
                    className="h-11"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="auth-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete={
                        mode === "signup" ? "new-password" : "current-password"
                      }
                      className="h-11 pr-10"
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((current) => !current)}
                    >
                      {showPassword ? (
                        <EyeOffIcon className="size-4" />
                      ) : (
                        <EyeIcon className="size-4" />
                      )}
                    </button>
                  </div>
                  {mode === "signin" ? (
                    <button
                      type="button"
                      className="self-end text-sm font-medium text-foreground underline underline-offset-2"
                      onClick={() => setMode("forgot")}
                    >
                      Forgot password?
                    </button>
                  ) : null}
                </div>
              </>
            )}
            <Button
              type="submit"
              className="h-11 w-full font-heading font-extrabold"
              disabled={submitting || (awaitingOtp && otp.trim().length !== 6)}
            >
              {awaitingOtp
                ? "Verify"
                : mode === "signup"
                  ? "Create Account"
                  : mode === "forgot"
                    ? "Send reset link"
                    : "Sign In"}
            </Button>
            {mode === "forgot" ? (
              <p className="text-center text-sm text-muted-foreground">
                Remember your password?{" "}
                <button
                  type="button"
                  className="font-medium text-foreground underline underline-offset-2"
                  onClick={() => setMode("signin")}
                >
                  Sign In
                </button>
              </p>
            ) : awaitingOtp ? null : (
              <>
                <div className="flex items-center gap-3">
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-xs font-medium tracking-wide text-muted-foreground">
                    Or
                  </span>
                  <span className="h-px flex-1 bg-border" />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-full"
                  onClick={() => void handleGoogle()}
                >
                  <GoogleGlyph />
                  Continue with Google
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  {mode === "signin" ? "Registered? " : "Have an account? "}
                  <button
                    type="button"
                    className="font-medium text-foreground underline underline-offset-2"
                    onClick={() =>
                      setMode((current) =>
                        current === "signin" ? "signup" : "signin",
                      )
                    }
                  >
                    {mode === "signin" ? "Sign Up" : "Sign In"}
                  </button>
                </p>
              </>
            )}
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
