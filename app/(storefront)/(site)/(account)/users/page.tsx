import { AccountSettingsCards } from "@/components/account/account-settings-cards";

export default function AccountPage() {
  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">
          Account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your name, email, phone, password, linked accounts, and
          sessions.
        </p>
      </div>
      <AccountSettingsCards variant="customer" />
    </section>
  );
}
