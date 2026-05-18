"use client";

import {useSession} from "next-auth/react";
import {
    Building2,
    ClipboardList,
    FileText,
    Loader2,
    Send,
    Shield,
    UserRound,
} from "lucide-react";
import {useCallback, useMemo, useState, type SubmitEvent} from "react";
import type { Session } from "next-auth";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { useTicketStatusPoll } from "@/components/hooks/use-ticket-status-poll";
import { TicketSuccessDialog } from "@/components/tickets/ticket-success-dialog";
import type { TicketSuccessData } from "@/components/tickets/ticket-success-dialog";
import {FormField} from "@/components/ui/form-field";
import {FormSection} from "@/components/ui/form-section";
import {Autocomplete} from "@/components/ui/autocomplete";
import {inputClassName, surfaceCardClassName} from "@/components/ui/field-styles";
import {LoadingButton} from "@/components/ui/loading-button";
import {cn} from "@/lib/utils/cn";
import {
    DEPARTAMENTOS,
    FERRAMENTAS,
    IMPACTOS_OPERACIONAIS,
    ONDE_AFETANDO,
    UNIDADES_NEGOCIO,
} from "@/lib/constants/form-options";
import type {CreateTicketInput} from "@/types/ticket";

type FieldErrors = Partial<Record<keyof CreateTicketInput, string>>;

type TicketFormProps = {
    anonymous?: boolean;
};

const emptyForm = (): CreateTicketInput => ({
    resumo: "",
    nomeSolicitante: "",
    departamento: "",
    unidadeNegocio: "",
    oQueDeveSerFeito: "",
    comoDeveFicar: "",
    ferramentas: "",
    travaOperacional: "",
    ondeAfetando: "",
    emailSolicitante: "",
});

function buildInitialForm(
    anonymous: boolean,
    session: Session | null,
): CreateTicketInput {
    const base = emptyForm();
    if (anonymous || !session?.user) return base;
    return {
        ...base,
        nomeSolicitante: session.user.name ?? "",
        emailSolicitante: session.user.email ?? "",
    };
}

type TicketFormContentProps = {
    anonymous: boolean;
    initialForm: CreateTicketInput;
};

export function TicketForm({ anonymous = false }: TicketFormProps) {
    const { data: session, status } = useSession();

    if (!anonymous && status === "loading") {
        return <div className="skeleton h-[520px] w-full rounded-2xl" />;
    }

    const initialForm = buildInitialForm(anonymous, session);
    const formKey = anonymous ? "anonymous" : (session?.user?.id ?? "auth");

    return (
        <TicketFormContent
            key={formKey}
            anonymous={anonymous}
            initialForm={initialForm}
        />
    );
}

function TicketFormContent({
    anonymous,
    initialForm,
}: TicketFormContentProps) {
    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState<TicketSuccessData | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [pendingTicketId, setPendingTicketId] = useState<string | null>(null);
    const [awaitingAzure, setAwaitingAzure] = useState(false);

    const openSuccess = useCallback((data: TicketSuccessData) => {
        setSuccess(data);
        setDialogOpen(true);
        setAwaitingAzure(false);
        setPendingTicketId(null);
    }, []);

    const pollHandlers = useMemo(
        () => ({
            onSuccess: openSuccess,
            onError: (message: string) => {
                setSubmitError(message);
                setAwaitingAzure(false);
                setPendingTicketId(null);
            },
            onTimeout: () => {
                setSubmitError(
                    "Tempo esgotado aguardando confirmação do Azure. Verifique no Azure Boards se o chamado foi criado.",
                );
                setAwaitingAzure(false);
                setPendingTicketId(null);
            },
        }),
        [openSuccess],
    );

    useTicketStatusPoll(pendingTicketId, Boolean(pendingTicketId), pollHandlers);

    const apiUrl = anonymous ? "/api/tickets/anonymous" : "/api/tickets";

    const updateField = useCallback(
        <K extends keyof CreateTicketInput>(key: K, value: CreateTicketInput[K]) => {
            setForm((prev) => ({...prev, [key]: value}));
            setErrors((prev) => ({...prev, [key]: undefined}));
        },
        [],
    );

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setSubmitError(null);
        setLoading(true);

        try {
            const response = await fetch(apiUrl, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(form),
            });

            const data = (await response.json()) as {
                ok?: boolean;
                error?: string;
                issues?: FieldErrors;
                ticketId?: string;
                workItemId?: number;
                workItemUrl?: string;
            };

            if (!response.ok) {
                if (data.issues) setErrors(data.issues);
                setSubmitError(data.error ?? "Não foi possível enviar o chamado.");
                return;
            }

            setForm(initialForm);

            if (data.workItemId != null) {
                openSuccess({
                    workItemId: data.workItemId,
                    workItemUrl: data.workItemUrl,
                });
                return;
            }

            if (data.ticketId) {
                setPendingTicketId(data.ticketId);
                setAwaitingAzure(true);
            }
        } catch {
            setSubmitError("Erro de rede ao enviar o chamado.");
        } finally {
            setLoading(false);
        }
    }

    function closeDialog() {
        setDialogOpen(false);
        setSuccess(null);
    }

    return (
        <>
            <div className="mb-8 space-y-2">
                <div
                    className={cn(
                        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide",
                        anonymous
                            ? "bg-warning/15 text-warning"
                            : "bg-primary/10 text-primary",
                    )}
                >
                    {anonymous ? (
                        <>
                            <Shield className="size-3.5"/>
                            Chamado anônimo
                        </>
                    ) : (
                        "Nova solicitação"
                    )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-base-content">
                    {anonymous ? "Abrir chamado sem login" : "Abrir chamado"}
                </h1>
                {anonymous ? (
                    <p className="max-w-2xl text-sm sm:text-base text-base-content/60 leading-relaxed">
                        Seu chamado será registrado de forma anônima. Nome e e-mail não serão
                        solicitados.
                    </p>
                ) : null}
            </div>

            {awaitingAzure ? (
                <div
                    role="status"
                    className="mb-6 flex items-center gap-3 rounded-xl border border-info/30 bg-info/10 px-4 py-3 text-sm text-base-content"
                >
                    <Loader2 className="size-4 shrink-0 animate-spin text-info"/>
                    Aguardando número do ticket no Azure…
                </div>
            ) : null}

            <form
                onSubmit={handleSubmit}
                className={cn(surfaceCardClassName, "overflow-hidden")}
            >
                <div className="border-b border-base-300/70 px-6 py-5 sm:px-8 sm:py-6 bg-base-200/40">
                    {submitError ? (
                        <div
                            role="alert"
                            className="alert alert-error text-sm rounded-xl mb-0"
                        >
                            {submitError}
                        </div>
                    ) : (
                        <p className="text-sm text-base-content/55">
                            Campos com{" "}
                            <span className="text-primary font-semibold">*</span> são
                            obrigatórios.
                        </p>
                    )}
                </div>

                <div className="space-y-10 px-6 py-8 sm:px-8 sm:py-10">
                    <FormSection
                        icon={UserRound}
                        title={anonymous ? "Demanda" : "Solicitante"}
                        description={
                            anonymous
                                ? "Descreva resumidamente o que precisa ser atendido."
                                : "Quem está registrando a demanda e como entrar em contato."
                        }
                        columns={anonymous ? 1 : 2}
                    >
                        <FormField
                            label="Descrição da demanda resumida"
                            htmlFor="resumo"
                            required
                            error={errors.resumo}
                            fullWidth
                        >
                            <input
                                id="resumo"
                                className={inputClassName}
                                value={form.resumo}
                                onChange={(e) => updateField("resumo", e.target.value)}
                                maxLength={255}
                                placeholder="Ex.: Demonstrativo no Painel TV dentro do Sittax ADMIN"
                            />
                        </FormField>

                        {!anonymous ? (
                            <>
                                <FormField
                                    label="Nome do solicitante"
                                    htmlFor="nomeSolicitante"
                                    required
                                    error={errors.nomeSolicitante}
                                >
                                    <input
                                        id="nomeSolicitante"
                                        className={inputClassName}
                                        value={form.nomeSolicitante}
                                        onChange={(e) =>
                                            updateField("nomeSolicitante", e.target.value)
                                        }
                                    />
                                </FormField>

                                <FormField
                                    label="E-mail do solicitante"
                                    htmlFor="emailSolicitante"
                                    required
                                    error={errors.emailSolicitante}
                                >
                                    <input
                                        id="emailSolicitante"
                                        type="email"
                                        className={inputClassName}
                                        value={form.emailSolicitante}
                                        onChange={(e) =>
                                            updateField("emailSolicitante", e.target.value)
                                        }
                                    />
                                </FormField>
                            </>
                        ) : null}
                    </FormSection>

                    <div className="divider my-0 opacity-50"/>

                    <FormSection
                        icon={Building2}
                        title="Contexto organizacional"
                        description="Departamento, unidade, ferramenta e impacto da solicitação."
                    >
                        <FormField
                            label="Departamento"
                            htmlFor="departamento"
                            required
                            error={errors.departamento}
                        >
                            <Autocomplete
                                id="departamento"
                                value={form.departamento}
                                options={DEPARTAMENTOS}
                                placeholder="Buscar departamento…"
                                onChange={(v) => updateField("departamento", v)}
                            />
                        </FormField>

                        <FormField
                            label="Unidade de negócios"
                            htmlFor="unidadeNegocio"
                            required
                            error={errors.unidadeNegocio}
                        >
                            <Autocomplete
                                id="unidadeNegocio"
                                value={form.unidadeNegocio}
                                options={UNIDADES_NEGOCIO}
                                placeholder="Buscar unidade…"
                                onChange={(v) => updateField("unidadeNegocio", v)}
                            />
                        </FormField>

                        <FormField
                            label="Ferramentas"
                            htmlFor="ferramentas"
                            required
                            error={errors.ferramentas}
                        >
                            <Autocomplete
                                id="ferramentas"
                                value={form.ferramentas}
                                options={FERRAMENTAS}
                                placeholder="Buscar ferramenta…"
                                onChange={(v) => updateField("ferramentas", v)}
                            />
                        </FormField>

                        <FormField
                            label="Trava o operacional"
                            htmlFor="travaOperacional"
                            required
                            error={errors.travaOperacional}
                        >
                            <Autocomplete
                                id="travaOperacional"
                                value={form.travaOperacional}
                                options={IMPACTOS_OPERACIONAIS}
                                placeholder="Buscar impacto…"
                                onChange={(v) => updateField("travaOperacional", v)}
                            />
                        </FormField>

                        <FormField
                            label="Onde está afetando?"
                            htmlFor="ondeAfetando"
                            required
                            error={errors.ondeAfetando}
                            fullWidth
                        >
                            <Autocomplete
                                id="ondeAfetando"
                                value={form.ondeAfetando}
                                options={ONDE_AFETANDO}
                                placeholder="Buscar área afetada…"
                                onChange={(v) => updateField("ondeAfetando", v)}
                            />
                        </FormField>
                    </FormSection>

                    <div className="divider my-0 opacity-50"/>

                    <FormSection
                        icon={FileText}
                        title="Detalhes da demanda"
                        description="O que precisa ser feito e como deve ficar após a entrega."
                        columns={1}
                    >
                        <FormField
                            label="Demanda (O que fazer):"
                            htmlFor="oQueDeveSerFeito"
                            required
                            error={errors.oQueDeveSerFeito}
                            hint="Suporta formatação e colar imagens (Ctrl+V)."
                            fullWidth
                        >
                            <RichTextEditor
                                id="oQueDeveSerFeito"
                                value={form.oQueDeveSerFeito}
                                onChange={(html) => updateField("oQueDeveSerFeito", html)}
                                placeholder="Descreva a demanda com o máximo de detalhes…"
                                minHeight="220px"
                            />
                        </FormField>

                        <FormField
                            label="Resultado Esperado:"
                            htmlFor="comoDeveFicar"
                            required
                            error={errors.comoDeveFicar}
                            fullWidth
                        >
                            <RichTextEditor
                                id="comoDeveFicar"
                                value={form.comoDeveFicar}
                                onChange={(html) => updateField("comoDeveFicar", html)}
                                placeholder="Descreva o resultado esperado…"
                                minHeight="180px"
                            />
                        </FormField>
                    </FormSection>
                </div>

                <div
                    className="sticky bottom-0 border-t border-base-300/70 bg-base-100/95 px-6 py-4 sm:px-8 backdrop-blur-sm flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-xs text-base-content/50 flex items-center gap-1.5">
                        <ClipboardList className="size-3.5 shrink-0"/>
                        {anonymous ? "Chamado anônimo · tag TimeDados" : "Tag TimeDados"}
                    </p>
                    <LoadingButton
                        type="submit"
                        loading={loading || awaitingAzure}
                        size="lg"
                        className="w-full sm:w-auto gap-2"
                    >
                        <Send className="size-4"/>
                        Enviar chamado
                    </LoadingButton>
                </div>
            </form>

            <TicketSuccessDialog
                open={dialogOpen}
                data={success}
                onClose={closeDialog}
            />
        </>
    );
}
