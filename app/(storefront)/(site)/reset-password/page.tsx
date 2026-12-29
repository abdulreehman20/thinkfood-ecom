import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/storefront/reset-password-form";
import { CheckoutSkeleton } from "@/components/storefront/storefront-skeletons";

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-16">
      <Suspense fallback={<CheckoutSkeleton />}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
