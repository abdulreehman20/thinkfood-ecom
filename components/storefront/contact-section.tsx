"use client";

import {
  AtSignIcon,
  Clock3Icon,
  MailIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
  Share2Icon,
} from "lucide-react";
import * as React from "react";
import { submitContactAction } from "@/actions/contacts";
import { RecaptchaCheckbox } from "@/components/storefront/recaptcha-checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { siteAddress, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type ContactSectionProps = {
  className?: string;
};

type FormState = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

function ContactDetail({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 py-5 first:pt-0 last:pb-0">
      <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-heading text-sm font-extrabold tracking-wide">
          {title}
        </h3>
        <div className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {children}
        </div>
      </div>
    </div>
  );
}

export function ContactSection({ className }: ContactSectionProps) {
  const [form, setForm] = React.useState<FormState>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [captchaToken, setCaptchaToken] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(values: FormState): FormErrors {
    const next: FormErrors = {};
    if (!values.name.trim()) next.name = "Name is required.";
    if (!values.email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = "Enter a valid email address, like name@example.com.";
    }
    if (!values.message.trim()) next.message = "Message is required.";
    else if (values.message.trim().length < 5) {
      next.message = "Message must be at least 5 characters.";
    }
    if (!values.phone.trim()) next.phone = "Phone is required.";
    else if (values.phone.replace(/\D/g, "").length < 10) {
      next.phone = "Enter a valid phone number.";
    }
    return next;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!captchaToken) {
      toast.add({
        title: "Could not send",
        description: "Please complete the captcha.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitContactAction({ ...form, captchaToken });
      if (!result.ok) {
        toast.add({
          title: "Could not send",
          description: result.error,
          type: "error",
        });
        return;
      }
      toast.add({
        title: "Message sent",
        description: "Thanks for reaching out. We’ll get back to you soon.",
        type: "success",
      });
      setForm({ name: "", email: "", phone: "", message: "" });
      setCaptchaToken("");
      window.grecaptcha?.reset();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className={cn(
        "mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-16 [&>*]:min-w-0",
        className,
      )}
    >
      <div>
        <p className="font-heading text-xs font-bold tracking-[0.2em] text-primary">
          Get in touch
        </p>
        <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
          Contact details
        </h2>
        <p className="mt-3 max-w-md text-sm text-muted-foreground">
          Visit us, call us, or drop a message — ThinkFood is ready when the
          craving hits.
        </p>

        <div className="mt-8 divide-y divide-border">
          <ContactDetail
            icon={<MapPinIcon className="size-4" />}
            title="Visit Us"
          >
            <p>{siteAddress()}</p>
          </ContactDetail>

          <ContactDetail
            icon={<Clock3Icon className="size-4" />}
            title="Hours of Operation"
          >
            <ul className="space-y-1">
              {siteConfig.hours.map((row) => (
                <li key={row.label} className="flex justify-between gap-4">
                  <span>{row.label}</span>
                  <span className="text-foreground">{row.value}</span>
                </li>
              ))}
            </ul>
          </ContactDetail>

          <ContactDetail
            icon={<PhoneIcon className="size-4" />}
            title="Call or WhatsApp Us"
          >
            <p>
              <a
                href={siteConfig.phoneHref}
                className="font-medium text-foreground hover:text-primary"
              >
                {siteConfig.phone}
              </a>
            </p>
            <p className="mt-1">
              <a
                href={siteConfig.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
              >
                <MessageCircleIcon className="size-3.5" />
                Chat on WhatsApp
              </a>
            </p>
          </ContactDetail>

          <ContactDetail
            icon={<MailIcon className="size-4" />}
            title="Email Us"
          >
            <a
              href={siteConfig.emailHref}
              className="font-medium text-foreground hover:text-primary"
            >
              {siteConfig.email}
            </a>
          </ContactDetail>

          <ContactDetail
            icon={<Share2Icon className="size-4" />}
            title="Connect on Social Media"
          >
            <div className="flex flex-wrap gap-3">
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
              >
                <Share2Icon className="size-3.5" />
                Facebook
              </a>
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
              >
                <AtSignIcon className="size-3.5" />
                Instagram
              </a>
            </div>
          </ContactDetail>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
          Connect With Us
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Have a question about an order, reservation, or catering? Send us a
          note and we’ll reply as soon as we can.
        </p>

        <form
          className="mt-6 flex flex-col gap-4"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-name">Name</Label>
            <Input
              id="contact-name"
              name="name"
              autoComplete="name"
              value={form.name}
              aria-invalid={Boolean(errors.name)}
              className="h-11"
              onChange={(event) => updateField("name", event.target.value)}
            />
            {errors.name ? (
              <p className="text-xs text-destructive">{errors.name}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-email">Email</Label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              aria-invalid={Boolean(errors.email)}
              className="h-11"
              onChange={(event) => updateField("email", event.target.value)}
            />
            {errors.email ? (
              <p className="text-xs text-destructive">{errors.email}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-phone">Phone</Label>
            <Input
              id="contact-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              aria-invalid={Boolean(errors.phone)}
              className="h-11"
              onChange={(event) => updateField("phone", event.target.value)}
            />
            {errors.phone ? (
              <p className="text-xs text-destructive">{errors.phone}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-message">Message (optional)</Label>
            <Textarea
              id="contact-message"
              name="message"
              value={form.message}
              placeholder="Tell us how we can help"
              className="min-h-28 rounded-2xl border border-border bg-background"
              onChange={(event) => updateField("message", event.target.value)}
            />
          </div>

          <RecaptchaCheckbox onChange={setCaptchaToken} />

          <Separator className="my-1" />

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="h-12 font-heading text-sm font-extrabold"
          >
            {submitting ? "Sending…" : "Send Message"}
          </Button>
        </form>
      </div>
    </section>
  );
}
