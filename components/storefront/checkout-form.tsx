"use client";

import {
  BanknoteIcon,
  BikeIcon,
  CheckIcon,
  CreditCardIcon,
  Loader2Icon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { placeOrderAction } from "@/actions/orders";
import { ProductImage } from "@/components/product-image";
import {
  OrderLinePrice,
  OrderSavingsBoard,
  OrderSummaryTotals,
} from "@/components/storefront/order-summary";
import { useAuth } from "@/components/storefront/providers/auth-provider";
import { useCart } from "@/components/storefront/providers/cart-provider";
import { useFulfillment } from "@/components/storefront/providers/fulfillment-provider";
import { CheckoutSkeleton } from "@/components/storefront/storefront-skeletons";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { siteAddress } from "@/config/site";
import { productSizeLabel } from "@/constants/product-sizes";
import { SESSION_EXPIRED_MESSAGE } from "@/lib/action-result";
import { formatDisplayName } from "@/lib/format-display-name";
import { cn } from "@/lib/utils";

type FieldErrors = Partial<
  Record<
    | "customerName"
    | "customerPhone"
    | "shippingAddress"
    | "landmark"
    | "customerEmail"
    | "paymentType",
    string
  >
>;

export function CheckoutForm() {
  const router = useRouter();
  const { user, isAuthenticated, setOpen: setAuthOpen } = useAuth();
  const { items, totals, clearCart, hydrated } = useCart();
  const { choice, setDialogOpen, isOpen } = useFulfillment();
  const isPickup = choice?.type === "PICKUP";
  const [submitting, setSubmitting] = React.useState(false);
  const placedRef = React.useRef(false);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [placedOrder, setPlacedOrder] = React.useState<string | null>(null);

  const [customerName, setCustomerName] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [shippingAddress, setShippingAddress] = React.useState("");
  const [landmark, setLandmark] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [deliveryInstructions, setDeliveryInstructions] = React.useState("");
  const [paymentType] = React.useState<"COD">("COD");

  React.useEffect(() => {
    if (!user) return;
    setCustomerName((current) => current || user.name || "");
    setCustomerEmail((current) => current || user.email || "");
    setCustomerPhone((current) => current || user.phoneNumber || "");
  }, [user]);

  React.useEffect(() => {
    if (!hydrated) return;
    if (items.length > 0 && (placedOrder || placedRef.current)) {
      placedRef.current = false;
      setPlacedOrder(null);
      return;
    }
    if (placedRef.current) return;
    if (items.length === 0) {
      router.replace("/");
    }
  }, [hydrated, items.length, placedOrder, router]);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!customerName.trim()) next.customerName = "Full name is required.";
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, "").length < 10) {
      next.customerPhone = "Enter a valid mobile number.";
    }
    if (!isPickup && !shippingAddress.trim()) {
      next.shippingAddress = "Delivery address is required.";
    }
    if (!isPickup && !landmark.trim()) {
      next.landmark = "Nearest landmark is required.";
    }
    if (!choice) next.shippingAddress = "Choose delivery or pickup first.";
    if (
      customerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      next.customerEmail =
        "Enter a valid email address, like name@example.com.";
    }
    if (paymentType !== "COD") {
      next.paymentType = "Only Cash on Delivery is available right now.";
    }
    return next;
  }

  async function handlePlaceOrder(event: React.FormEvent) {
    event.preventDefault();

    if (!isOpen) {
      toast.add({
        title: "Restaurant is closed",
        description:
          "We are not taking orders right now. Please try again when we reopen.",
        type: "error",
      });
      return;
    }

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.add({
        title: "Check your details",
        description:
          Object.values(nextErrors)[0] ??
          "Fill in all required fields to continue.",
        type: "error",
      });
      return;
    }

    if (!isAuthenticated) {
      setAuthOpen(true);
      return;
    }

    if (items.length === 0) {
      router.replace("/");
      return;
    }

    setSubmitting(true);
    try {
      const result = await placeOrderAction({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: isPickup ? siteAddress() : shippingAddress.trim(),
        landmark: isPickup ? "Pickup" : landmark.trim(),
        customerEmail: customerEmail.trim(),
        deliveryInstructions: deliveryInstructions.trim() || undefined,
        paymentType: "COD",
        fulfillmentType: choice?.type ?? "DELIVERY",
        deliveryAreaId: choice?.type === "DELIVERY" ? choice.areaId : undefined,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          size: item.size,
          specialInstructions: item.instructions,
        })),
      });

      if (!result.ok) {
        toast.add({
          title: "Could not place order",
          description: result.error,
          type: "error",
        });
        if (result.error.toLowerCase().includes("verify")) {
          // Keep cart; user needs verification
        }
        if (
          result.error === SESSION_EXPIRED_MESSAGE ||
          /sign in|log in|session/i.test(result.error)
        ) {
          setAuthOpen(true);
        }
        return;
      }

      placedRef.current = true;
      setPlacedOrder(result.data.orderNumber);
      clearCart();
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <Dialog open onOpenChange={() => undefined}>
        <DialogContent
          showCloseButton={false}
          className="w-[min(100%-2rem,32rem)] gap-0 overflow-hidden rounded-[2rem] p-0 text-center sm:max-w-lg"
        >
          <div className="flex flex-col items-center px-6 pt-8 pb-6 sm:px-8 sm:pt-10">
            <span className="mb-5 flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
              <CheckIcon className="size-8" strokeWidth={2.5} aria-hidden />
            </span>
            <DialogHeader className="items-center gap-2 text-center">
              <DialogTitle className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                Order Placed
              </DialogTitle>
              <DialogDescription className="max-w-sm text-sm leading-relaxed sm:text-base">
                Your order will be ready in 30-45 minutes.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-6 w-full rounded-2xl border border-border bg-muted/60 px-4 py-4">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Order Number
              </p>
              <p className="mt-1 font-heading text-xl font-extrabold tracking-wide">
                #{placedOrder}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 border-t border-border bg-muted/30 px-6 py-5 sm:grid-cols-2 sm:px-8">
            <Button
              size="lg"
              className="h-12 w-full font-heading text-sm font-extrabold"
              onClick={() => router.push(`/history/${placedOrder}`)}
            >
              Track Your Order
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-12 w-full font-heading text-sm font-extrabold"
              onClick={() => router.push("/")}
            >
              Menu
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!hydrated) {
    return <CheckoutSkeleton />;
  }

  if (items.length === 0) {
    return (
      <p className="py-20 text-center text-sm text-muted-foreground">
        Your cart is empty. Redirecting…
      </p>
    );
  }

  return (
    <form
      onSubmit={handlePlaceOrder}
      className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:gap-10 lg:px-8 lg:py-12"
      noValidate
    >
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
        <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
          Checkout
        </h1>
        <p className="mt-3 inline-flex items-start gap-2 text-sm text-muted-foreground">
          <BikeIcon className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            This is a{" "}
            <strong className="text-foreground">
              {isPickup ? "Pick-Up Order" : "Delivery Order"}
            </strong>
            . Just a last step, please enter your details:
          </span>
        </p>

        <div className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-name">
              Full Name <span className="text-destructive">*Required</span>
            </Label>
            <Input
              id="checkout-name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="h-11 rounded-2xl"
              autoComplete="name"
              aria-invalid={Boolean(errors.customerName)}
            />
            {errors.customerName ? (
              <p className="text-xs text-destructive">{errors.customerName}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-phone">
              Mobile Number <span className="text-destructive">*Required</span>
            </Label>
            <Input
              id="checkout-phone"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="03xx-xxxxxxx"
              className="h-11 rounded-2xl"
              autoComplete="tel"
              aria-invalid={Boolean(errors.customerPhone)}
            />
            {errors.customerPhone ? (
              <p className="text-xs text-destructive">{errors.customerPhone}</p>
            ) : null}
          </div>

          {isPickup ? (
            <div className="rounded-2xl border border-border bg-muted/40 p-4 text-sm">
              <p className="font-heading text-xs font-extrabold">
                Pickup location
              </p>
              <p className="mt-1 text-muted-foreground">{siteAddress()}</p>
              <button
                type="button"
                className="mt-2 text-xs font-semibold underline"
                onClick={() => setDialogOpen(true)}
              >
                Change fulfillment
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                <Label htmlFor="checkout-address">
                  Delivery Address{" "}
                  <span className="text-destructive">*Required</span>
                </Label>
                <Input
                  id="checkout-address"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Enter your complete address"
                  className="h-11 rounded-2xl"
                  autoComplete="street-address"
                  aria-invalid={Boolean(errors.shippingAddress)}
                />
                {errors.shippingAddress ? (
                  <p className="text-xs text-destructive">
                    {errors.shippingAddress}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="checkout-landmark">
                    Nearest Landmark{" "}
                    <span className="text-destructive">*Required</span>
                  </Label>
                  <Input
                    id="checkout-landmark"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="h-11 rounded-2xl"
                    aria-invalid={Boolean(errors.landmark)}
                  />
                  {errors.landmark ? (
                    <p className="text-xs text-destructive">
                      {errors.landmark}
                    </p>
                  ) : null}
                </div>
              </div>
            </>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-email">Email Address</Label>
            <Input
              id="checkout-email"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="h-11 rounded-2xl"
              autoComplete="email"
              aria-invalid={Boolean(errors.customerEmail)}
            />
            {errors.customerEmail ? (
              <p className="text-xs text-destructive">{errors.customerEmail}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-instructions">Delivery Instructions</Label>
            <Textarea
              id="checkout-instructions"
              value={deliveryInstructions}
              onChange={(e) => setDeliveryInstructions(e.target.value)}
              placeholder="Gate code, floor, preferred drop-off…"
              className="min-h-24 rounded-2xl"
            />
          </div>

          <div className="mt-2">
            <p className="font-heading text-sm font-extrabold">
              Payment Information
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors",
                  paymentType === "COD"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background",
                )}
                aria-pressed={paymentType === "COD"}
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <BanknoteIcon className="size-4" />
                </span>
                <span>
                  <span className="block font-heading text-xs font-extrabold">
                    Cash on Delivery
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Pay when you receive
                  </span>
                </span>
              </button>

              <div
                className="flex cursor-not-allowed items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3 opacity-60"
                aria-disabled
                title="Coming soon"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-black text-white">
                  <CreditCardIcon className="size-4" />
                </span>
                <span>
                  <span className="block font-heading text-xs font-extrabold">
                    Online Payment
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Coming soon
                  </span>
                </span>
              </div>
            </div>
            {errors.paymentType ? (
              <p className="mt-2 text-xs text-destructive">
                {errors.paymentType}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-heading text-sm font-extrabold">Order Summary</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.id} className="flex gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <ProductImage
                    src={item.image}
                    alt={formatDisplayName(item.name)}
                    sizes="56px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-xs font-bold">
                    {item.quantity} × {formatDisplayName(item.name)}
                  </p>
                  {item.size ? (
                    <p className="mt-0.5 text-xs font-medium">
                      Size: {productSizeLabel(item.size)}
                    </p>
                  ) : null}
                  {item.instructions ? (
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {item.instructions}
                    </p>
                  ) : null}
                  <div className="mt-1">
                    <OrderLinePrice
                      unitPrice={item.unitPrice}
                      originalUnitPrice={item.originalUnitPrice}
                      quantity={item.quantity}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-border pt-4">
            <OrderSummaryTotals totals={totals} />
          </div>

          <OrderSavingsBoard
            discountTotal={totals.discountTotal}
            className="mt-4"
          />

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="mt-5 h-12 w-full font-heading text-sm font-extrabold"
          >
            {submitting ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Placing order…
              </>
            ) : (
              "Place Order"
            )}
          </Button>

          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "link" }),
              "mt-2 h-auto w-full justify-center text-xs text-muted-foreground",
            )}
          >
            ← Continue to add more items
          </Link>
        </div>
      </aside>
    </form>
  );
}
