"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";

/** Mantém a sessão ativa renovando o access token via callback JWT do NextAuth. */
export function SessionRefresh() {
  const { data: session, update } = useSession();

  useEffect(() => {
    if (!session?.accessTokenExpires) return;

    const msUntilRefresh = session.accessTokenExpires - Date.now() - 60_000;
    if (msUntilRefresh <= 0) {
      void update();
      return;
    }

    const timer = window.setTimeout(() => {
      void update();
    }, msUntilRefresh);

    return () => window.clearTimeout(timer);
  }, [session?.accessTokenExpires, update]);

  useEffect(() => {
    if (session?.error === "RefreshTokenExpired") {
      window.location.href = "/login?error=session_expired";
    }
  }, [session?.error]);

  return null;
}
