export default function AccountPage() {
  return (
    <section className="flex flex-col gap-3">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight">
        Account
      </h1>
      <p className="text-muted-foreground">
        Add UI after authentication. Profile details, saved addresses, and
        preferences will live here once real auth is connected.
      </p>
      <div className="mt-4 rounded-3xl border border-dashed border-border bg-muted/40 px-6 py-12 text-center text-sm text-muted-foreground">
        Placeholder — profile fields coming after auth.
      </div>
    </section>
  );
}
