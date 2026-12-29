"use client";

import { useSearchParams } from "next/navigation";
import * as React from "react";
import { authClient, useSession } from "@/lib/auth-client";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  phoneNumber?: string | null;
};

type AuthContextValue = {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isPending: boolean;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  logout: () => Promise<void>;
  refresh: () => void;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

function AuthLoginQuery({ onLogin }: { onLogin: () => void }) {
  const params = useSearchParams();

  React.useEffect(() => {
    if (params.get("auth") === "login") onLogin();
  }, [params, onLogin]);

  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending, refetch } = useSession();
  const [isOpen, setOpen] = React.useState(false);
  const openLogin = React.useCallback(() => setOpen(true), []);

  const user = data?.user
    ? {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: (data.user as { role?: string }).role ?? null,
        phoneNumber: (data.user as { phoneNumber?: string | null }).phoneNumber,
      }
    : null;

  async function logout() {
    await authClient.signOut();
    refetch();
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: Boolean(user),
        user,
        isPending,
        isOpen,
        setOpen,
        logout,
        refresh: () => {
          refetch();
        },
      }}
    >
      <React.Suspense fallback={null}>
        <AuthLoginQuery onLogin={openLogin} />
      </React.Suspense>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
