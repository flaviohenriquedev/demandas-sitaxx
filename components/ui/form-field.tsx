import type {ReactNode} from "react";
import {cn} from "@/lib/utils/cn";

type FormFieldProps = {
    label: string;
    htmlFor: string;
    error?: string;
    hint?: string;
    required?: boolean;
    children: ReactNode;
    className?: string;
    fullWidth?: boolean;
};

export function FormField({
                              label,
                              htmlFor,
                              error,
                              hint,
                              required,
                              children,
                              className,
                              fullWidth = false,
                          }: FormFieldProps) {
    return (
        <div
            className={cn(
                "flex flex-col gap-2",
                fullWidth && "md:col-span-2",
                className,
            )}
        >
            <label
                htmlFor={htmlFor}
                className="text-sm font-medium text-base-content/90"
            >
                {label}
                {required ? (
                    <span className="text-primary font-semibold" aria-hidden>
            {" "}
                        *
          </span>
                ) : null}
            </label>
            {children}
            {error ? (
                <p className="text-xs font-medium text-error" role="alert">
                    {error}
                </p>
            ) : hint ? (
                <p className="text-xs text-base-content/50 leading-relaxed">{hint}</p>
            ) : null}
        </div>
    );
}
