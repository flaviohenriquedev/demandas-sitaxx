import type {LucideIcon} from "lucide-react";
import type {ReactNode} from "react";
import {cn} from "@/lib/utils/cn";
import {surfaceMutedClassName} from "@/components/ui/field-styles";

type FormSectionProps = {
    icon: LucideIcon;
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
    columns?: 1 | 2;
};

export function FormSection({
                                icon: Icon,
                                title,
                                description,
                                children,
                                className,
                                columns = 2,
                            }: FormSectionProps) {
    return (
        <section className={cn("space-y-5", className)}>
            <div className={cn("flex gap-4 p-4 sm:p-5", surfaceMutedClassName)}>
                <div
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" strokeWidth={2}/>
                </div>
                <div className="min-w-0 pt-0.5">
                    <h3 className="text-base font-semibold text-base-content">{title}</h3>
                    {description ? (
                        <p className="mt-1 text-sm text-base-content/60 leading-relaxed">
                            {description}
                        </p>
                    ) : null}
                </div>
            </div>
            <div
                className={cn(
                    "grid gap-5",
                    columns === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1",
                )}
            >
                {children}
            </div>
        </section>
    );
}
