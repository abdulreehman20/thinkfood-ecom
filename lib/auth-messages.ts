const BY_CODE: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Incorrect email, phone, or password.",
  INVALID_PASSWORD: "Incorrect email, phone, or password.",
  USER_NOT_FOUND: "Incorrect email, phone, or password.",
  USER_ALREADY_EXISTS:
    "An account with this email already exists. Sign in instead.",
  EMAIL_NOT_VERIFIED: "Verify your email before signing in.",
  INVALID_OTP: "That code is incorrect. Check it and try again.",
  OTP_EXPIRED: "That code has expired. Request a new one.",
  INVALID_TOKEN:
    "This reset link is invalid or has expired. Request a new one.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters.",
  PASSWORD_TOO_LONG: "Password must be 128 characters or fewer.",
  FAILED_TO_CREATE_USER: "We could not create your account. Please try again.",
  INVALID_EMAIL: "Enter a valid email address, like name@example.com.",
};

/** Turn a Better Auth error into a sentence a customer can act on. */
export function authErrorMessage(
  error: { code?: string; message?: string } | null | undefined,
  fallback: string,
) {
  if (!error) return fallback;
  if (error.code && BY_CODE[error.code]) return BY_CODE[error.code];
  const message = error.message?.trim();
  if (!message) return fallback;
  if (/invalid.*(email|password|credential)/i.test(message)) {
    return "Incorrect email, phone, or password.";
  }
  return message;
}
