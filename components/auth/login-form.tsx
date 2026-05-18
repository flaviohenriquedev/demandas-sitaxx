"use client";

import {signIn} from "next-auth/react";
import {LockKeyhole, Mail, UserRound} from "lucide-react";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import {type SubmitEvent, useState} from "react";
import {BrandLogo} from "@/components/layout/brand-logo";
import {FormField} from "@/components/ui/form-field";
import {LoadingButton} from "@/components/ui/loading-button";
import {cn} from "@/lib/utils/cn";
import {surfaceCardClassName} from "@/components/ui/field-styles";

export function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get("callbackUrl") ?? "/";
    const sessionExpired = searchParams.get("error") === "session_expired";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setLoading(true);

        const result = await signIn("credentials", {
            email: email.trim().toLowerCase(),
            password,
            redirect: false,
        });

        setLoading(false);

        if (result?.error) {
            setError("E-mail ou senha inválidos, ou usuário inativo.");
            return;
        }

        router.push(callbackUrl);
        router.refresh();
    }

    return (
        <div className="w-full max-w-[420px]">
            <div className="mb-8 lg:hidden">
                <BrandLogo/>
            </div>

            <div className={cn(surfaceCardClassName, "p-8 sm:p-10")}>
                <div className="mb-8 space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight text-base-content">
                        Bem-vindo de volta
                    </h1>
                    <p className="text-sm text-base-content/60 leading-relaxed">
                        Entre com seu e-mail corporativo para acessar o painel de chamados.
                    </p>
                </div>

                {sessionExpired ? (
                    <div role="alert" className="alert alert-warning text-sm mb-6 rounded-xl">
                        Sua sessão expirou. Faça login novamente.
                    </div>
                ) : null}

                {error ? (
                    <div role="alert" className="alert alert-error text-sm mb-6 rounded-xl">
                        {error}
                    </div>
                ) : null}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <FormField label="E-mail" htmlFor="email" required>
                        <label
                            className="input input-bordered flex items-center gap-2 h-11 min-h-11 bg-base-100 shadow-sm border-base-300/90 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 has-[:focus]:outline-none">
                            <Mail className="size-4 shrink-0 text-base-content/40"/>
                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                className="grow bg-transparent text-sm min-h-0 h-auto border-0 focus:outline-none"
                                placeholder="voce@sittax.com.br"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </label>
                    </FormField>

                    <FormField label="Senha" htmlFor="password" required>
                        <label
                            className="input input-bordered flex items-center gap-2 h-11 min-h-11 bg-base-100 shadow-sm border-base-300/90 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
                            <LockKeyhole className="size-4 shrink-0 text-base-content/40"/>
                            <input
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                className="grow bg-transparent text-sm min-h-0 h-auto border-0 focus:outline-none"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </label>
                    </FormField>

                    <LoadingButton
                        type="submit"
                        loading={loading}
                        size="lg"
                        className="w-full mt-2"
                    >
                        Entrar no painel
                    </LoadingButton>
                </form>

                <div className="divider my-8 text-xs text-base-content/40">ou</div>

                <Link
                    href="/chamado"
                    className="btn btn-outline btn-block h-12 min-h-12 gap-2 border-base-300 hover:border-primary hover:bg-primary/5"
                >
                    <UserRound className="size-4"/>
                    Abrir chamado sem login
                </Link>
            </div>
        </div>
    );
}
