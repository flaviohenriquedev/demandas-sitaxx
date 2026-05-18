"use client";

import {Moon, Sun} from "lucide-react";
import {useTheme} from "@/components/providers/theme-provider";

export function ThemeToggle() {
    const {theme, toggleTheme} = useTheme();
    const isDark = theme === "sittax-dark";

    return (
        <button
            type="button"
            className="btn btn-ghost btn-circle border border-base-300/70 bg-base-100 shadow-sm hover:bg-base-200"
            onClick={toggleTheme}
            aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
        >
            {isDark ? (
                <Sun className="size-5 text-primary"/>
            ) : (
                <Moon className="size-5"/>
            )}
        </button>
    );
}
