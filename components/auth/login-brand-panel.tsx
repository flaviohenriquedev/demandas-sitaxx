import {BarChart3, ShieldCheck, Zap} from "lucide-react";
import {BrandLogo} from "@/components/layout/brand-logo";

const highlights = [
    {
        icon: Zap,
        title: "Abertura rápida",
        text: "Formulário guiado alinhado aos campos do Azure Boards.",
    },
    {
        icon: BarChart3,
        title: "Time de Dados",
        text: "Chamados padronizados com contexto técnico e impacto operacional.",
    },
    {
        icon: ShieldCheck,
        title: "Acesso seguro",
        text: "Autenticação corporativa com usuários ativos no cadastro Sittax.",
    },
] as const;

export function LoginBrandPanel() {
    return (
        <aside
            className="login-brand-panel relative hidden lg:flex lg:w-[48%] xl:w-[52%] flex-col justify-between overflow-hidden p-10 xl:p-14">
            <div className="login-brand-pattern pointer-events-none absolute inset-0"/>

            <div className="relative z-10">
                <BrandLogo variant="inverse"/>
            </div>

            <div className="relative z-10 space-y-8 max-w-md">
                <div>
                    <h1 className="text-3xl xl:text-4xl font-bold text-white leading-tight tracking-tight">
                        Central de solicitações
                    </h1>
                </div>

                <ul className="space-y-4">
                    {highlights.map(({icon: Icon, title, text}) => (
                        <li
                            key={title}
                            className="flex gap-4 rounded-xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-sm"
                        >
                            <div
                                className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white">
                                <Icon className="size-5"/>
                            </div>
                            <div>
                                <p className="font-semibold text-white">{title}</p>
                                <p className="mt-1 text-sm text-white/75 leading-relaxed">
                                    {text}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            <p className="relative z-10 text-xs text-white/50">
                © {new Date().getFullYear()} Sittax · Uso interno
            </p>
        </aside>
    );
}
