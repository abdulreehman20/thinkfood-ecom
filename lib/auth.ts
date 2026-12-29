import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { emailOTP, phoneNumber } from "better-auth/plugins";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { type AppRole, ROLES } from "@/constants/roles";
import { db } from "@/lib/db";
import { sendOtpEmail, sendResetPasswordEmail } from "@/lib/email";

export const auth = betterAuth({
  database: prismaAdapter(db, {
    provider: "postgresql",
  }),
  appName: "ThinkFood",
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL,
  trustedOrigins: [
    "http://localhost:3000",
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
  ].filter((origin): origin is string => Boolean(origin)),
  secret: process.env.BETTER_AUTH_SECRET,
  rateLimit: {
    enabled: true,
    storage: "memory",
    customRules: {
      "/sign-in/email": { window: 900, max: 15 },
      "/sign-in/phone-number": { window: 900, max: 15 },
      "/sign-up/email": { window: 3600, max: 20 },
      "/email-otp/send-verification-otp": { window: 600, max: 20 },
      "/email-otp/verify-email": { window: 600, max: 20 },
      "/phone-number/send-otp": { window: 600, max: 20 },
      "/request-password-reset": { window: 900, max: 15 },
      "/email-otp/request-password-reset": { window: 900, max: 15 },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      await sendResetPasswordEmail({
        email: user.email,
        url,
        name: user.name,
      });
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
    sendOnSignIn: true,
  },
  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            // Never elevate role from Google profile
            mapProfileToUser: (profile) => ({
              name: profile.name,
              email: profile.email,
              image: profile.picture,
              emailVerified: Boolean(profile.email_verified),
            }),
          },
        }
      : {}),
  },
  user: {
    additionalFields: {
      role: {
        type: ["USER", "ADMIN"],
        required: false,
        defaultValue: ROLES.USER,
        input: false,
      },
    },
    deleteUser: {
      enabled: true,
    },
    changeEmail: {
      enabled: true,
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Force USER on every public create path (Google + email signup).
          // Admin bootstrap uses a dedicated action that sets role after create.
          return {
            data: {
              ...user,
              role: ROLES.USER,
            },
          };
        },
      },
    },
  },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      sendVerificationOnSignUp: true,
      overrideDefaultEmailVerification: true,
      changeEmail: { enabled: true },
      async sendVerificationOTP({ email, otp, type }) {
        await sendOtpEmail({ email, otp, type });
      },
    }),
    phoneNumber({
      sendOTP: async () => {
        // Stub SMS — do not log phone numbers or OTP codes.
      },
      signUpOnVerification: {
        getTempEmail: (phone) =>
          `${phone.replace(/\D/g, "")}@phone.thinkfood.local`,
        getTempName: (phone) => phone,
      },
      requireVerification: false,
    }),
    nextCookies(),
  ],
  advanced: {
    database: {
      // Schema not migrated yet in this pass
      validateSchema: false,
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type AuthUser = Session["user"] & { role?: AppRole };

export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function getCurrentUserProfile() {
  const session = await getSession();
  if (!session?.user) return null;
  const user = session.user as AuthUser;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phoneNumber ?? null,
    role: (user.role as AppRole) ?? ROLES.USER,
    emailVerified: Boolean(user.emailVerified),
    phoneVerified: Boolean(user.phoneNumberVerified),
    image: user.image ?? null,
  };
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.user) {
    throw new Error("UNAUTHORIZED");
  }
  return session as Session & { user: AuthUser };
}

export async function requireUserOrRedirect() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/?auth=login");
  }
  return session as Session & { user: AuthUser };
}

export async function requireAdmin() {
  const session = await requireUser();
  const role = (session.user as AuthUser).role;
  if (role !== ROLES.ADMIN) {
    console.error("[authz] requireAdmin denied", session.user.id);
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function requireAdminOrRedirect() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/?auth=login");
  }
  if ((session.user as AuthUser).role !== ROLES.ADMIN) {
    redirect("/");
  }
  return session as Session & { user: AuthUser };
}
