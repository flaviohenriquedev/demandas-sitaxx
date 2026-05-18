"use client";

import { signOut, useSession } from "next-auth/react";
import { ChevronDown, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserAvatar } from "@/components/ui/user-avatar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const { data: session } = useSession();
  const userName = session?.user?.name ?? "Usuário";
  const userEmail = session?.user?.email ?? "";

  return (
    <div className="desk-app min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-base-300/80 bg-base-100/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo showSubtitle className="min-w-0" />

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            {session?.user ? (
              <div className="dropdown dropdown-end">
                <button
                  type="button"
                  tabIndex={0}
                  className="flex items-center gap-2.5 rounded-xl border border-base-300/80 bg-base-100 py-1.5 pl-1.5 pr-3 shadow-sm transition-colors hover:bg-base-200/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  aria-label="Menu do usuário"
                >
                  <UserAvatar name={userName} size="sm" />
                  <div className="hidden min-w-0 text-left sm:block max-w-[180px] lg:max-w-[220px]">
                    <p className="truncate text-sm font-semibold leading-tight text-base-content">
                      {userName}
                    </p>
                    <p className="truncate text-xs text-base-content/55">
                      {userEmail}
                    </p>
                  </div>
                  <ChevronDown className="hidden size-4 shrink-0 text-base-content/40 sm:block" />
                </button>
                <ul
                  tabIndex={0}
                  className="dropdown-content menu z-50 mt-2 w-64 rounded-xl border border-base-300/80 bg-base-100 p-2 shadow-xl"
                >
                  <li className="menu-title px-2 py-1 sm:hidden">
                    <span className="truncate">{userName}</span>
                    <span className="truncate text-xs font-normal opacity-60">
                      {userEmail}
                    </span>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="rounded-lg text-error hover:bg-error/10"
                      onClick={() => signOut({ callbackUrl: "/login" })}
                    >
                      <LogOut className="size-4" />
                      Sair da conta
                    </button>
                  </li>
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {children}
      </main>
    </div>
  );
}
