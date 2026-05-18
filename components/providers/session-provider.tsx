"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";

type SessionProviderProps = {
  children: ReactNode;
};

export function AppSessionProvider({ children }: SessionProviderProps) {
  return (
    <SessionProvider
      refetchInterval={5 * 60}
      refetchOnWindowFocus
    >
      {children}
    </SessionProvider>
  );
}
