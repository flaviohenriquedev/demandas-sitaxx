import type {CreateTicketInput, TicketWebhookPayload} from "@/types/ticket";

type BuildWebhookPayloadParams = {
    form: CreateTicketInput;
    ticketId: string;
    anonymous: boolean;
    user?: {
        id: string;
        email: string;
        name: string;
    } | null;
};

export function buildWebhookPayload({
                                        form,
                                        ticketId,
                                        anonymous,
                                        user,
                                    }: BuildWebhookPayloadParams): TicketWebhookPayload {
    return {
        ticketId,
        submittedAt: new Date().toISOString(),
        anonymous,
        submittedBy: anonymous || !user ? null : user,
        resumo: form.resumo.trim(),
        nomeSolicitante: anonymous
            ? "Anônimo"
            : form.nomeSolicitante.trim(),
        departamento: form.departamento,
        unidadeNegocio: form.unidadeNegocio,
        oQueDeveSerFeito: form.oQueDeveSerFeito,
        comoDeveFicar: form.comoDeveFicar,
        ferramentas: form.ferramentas,
        travaOperacional: form.travaOperacional,
        ondeAfetando: form.ondeAfetando,
        emailSolicitante: anonymous
            ? ""
            : form.emailSolicitante.trim().toLowerCase(),
    };
}
