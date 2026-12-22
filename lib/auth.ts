import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { phoneNumber } from "better-auth/plugins";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { type AppRole, ROLES } from "@/constants/roles";
import { db } from "@/lib/db";

/**
 * Verification policy:
 * Sensitive storefront actions (place order, account delete) require
 * emailVerified === true OR phoneNumberVerified === true.
 */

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
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    requireEmailVerification: true,
    sendVerificationEmail: async ({
      user,
      url,
    }: {
      user: { email: string };
      url: string;
    }) => {
      // Stub — wire Resend/SMTP later
      console.info("[auth] verification email", user.email, url);
    },
    sendResetPassword: async ({ user, url }) => {
      console.info("[auth] reset password", user.email, url);
    },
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
      sendChangeEmailVerification: async ({
        user,
        newEmail,
        url,
      }: {
        user: { email: string };
        newEmail: string;
        url: string;
      }) => {
        console.info("[auth] change email OTP/link", user.email, newEmail, url);
      },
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
    phoneNumber({
      sendOTP: async ({ phoneNumber: phone, code }) => {
        // Stub SMS — log in development only
        console.info("[auth] phone OTP", phone, code);
      },
      signUpOnVerification: {
        getTempEmail: (phone) =>
          `${phone.replace(/\D/g, "")}@phone.thinkfood.local`,
        getTempName: (phone) => phone,
      },
      requireVerification: true,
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

export function isVerifiedForSensitiveActions(user: AuthUser): boolean {
  return Boolean(user.emailVerified || user.phoneNumberVerified);
}
