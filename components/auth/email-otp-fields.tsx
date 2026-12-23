"use client";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";

export function EmailOtpFields({
  id,
  value,
  onChange,
  email,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  email: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>Verification code</Label>
      <p className="text-sm text-muted-foreground">
        Enter the 6-digit code sent to {email}.
      </p>
      <InputOTP
        id={id}
        maxLength={6}
        value={value}
        onChange={onChange}
        containerClassName="justify-start"
      >
        <InputOTPGroup>
          {["a", "b", "c", "d", "e", "f"].map((slot, index) => (
            <InputOTPSlot key={slot} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}
