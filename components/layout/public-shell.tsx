import Link from "next/link";
import {LogIn} from "lucide-react";
import type {ReactNode} from "react";
import {BrandLogo} from "@/components/layout/brand-logo";
import {ThemeToggle} from "@/components/layout/theme-toggle";

type PublicShellProps = {
    children: ReactNode;
};

export function PublicShell({children}: PublicShellProps) {
    return (
        <div className="desk-app min-h-screen flex flex-col">
            <header className="sticky top-0 z-40 border-b border-base-300/80 bg-base-100/90 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <BrandLogo showSubtitle className="min-w-0"/>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <ThemeToggle/>
                        <Link
                            href="/login"
                            className="btn btn-ghost btn-sm gap-2 border border-base-300/80"
                        >
                            <LogIn className="size-4"/>
                            <span className="hidden sm:inline">Entrar</span>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                {children}
            </main>
        </div>
    );
}
