"use client";

import * as React from "react";

type AuthContextValue = {
  isAuthenticated: boolean;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  demoLogin: () => void;
  logout: () => void;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [isOpen, setOpen] = React.useState(false);

  function demoLogin() {
    setIsAuthenticated(true);
    setOpen(false);
  }

  function logout() {
    setIsAuthenticated(false);
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isOpen,
        setOpen,
        demoLogin,
        logout,
      }}
    >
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
