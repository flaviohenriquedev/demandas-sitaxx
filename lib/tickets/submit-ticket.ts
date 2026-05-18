import {randomUUID} from "crypto";
import {buildWebhookPayload} from "@/lib/tickets/build-webhook-payload";
import {setTicketPending, setTicketSuccess,} from "@/lib/tickets/callback-store";
import {getServerEnv} from "@/lib/config/env";
import {getCreateTicketSchema} from "@/lib/validations/ticket-schema";
import type {AzureWorkItemResponse, CreateTicketInput} from "@/types/ticket";
import type {TicketCallbackStatus} from "@/types/ticket-callback";

type SubmitTicketParams = {
    body: unknown;
    anonymous: boolean;
    user?: { id: string; email: string; name: string } | null;
};

export type SubmitTicketResult =
    | {
    ok: true;
    ticketId: string;
    status: TicketCallbackStatus;
    workItemId?: number;
    workItemUrl?: string;
}
    | {
    ok: false;
    status: number;
    error: string;
    issues?: Record<string, string[]>;
    details?: unknown;
};

function extractAzureIds(azure: AzureWorkItemResponse | Record<string, unknown> | null) {
    const workItemId =
        typeof azure === "object" && azure !== null && "id" in azure
            ? (azure.id as number)
            : undefined;

    const workItemUrl =
        typeof azure === "object" &&
        azure !== null &&
        "_links" in azure &&
        azure._links &&
        typeof azure._links === "object" &&
        "html" in azure._links &&
        azure._links.html &&
        typeof azure._links.html === "object" &&
        "href" in azure._links.html
            ? (azure._links.html.href as string)
            : undefined;

    return {workItemId, workItemUrl};
}

export async function submitTicket({
                                       body,
                                       anonymous,
                                       user,
                                   }: SubmitTicketParams): Promise<SubmitTicketResult> {
    const parsed = getCreateTicketSchema(anonymous).safeParse(body);
    if (!parsed.success) {
        return {
            ok: false,
            status: 400,
            error: "Dados inválidos",
            issues: parsed.error.flatten().fieldErrors,
        };
    }

    try {
        const env = getServerEnv();
        const ticketId = randomUUID();
        setTicketPending(ticketId);

        const form: CreateTicketInput = {
            ...parsed.data,
            nomeSolicitante: parsed.data.nomeSolicitante ?? "",
            emailSolicitante: parsed.data.emailSolicitante ?? "",
        };
        const webhookPayload = buildWebhookPayload({
            form,
            ticketId,
            anonymous,
            user,
        });

        const webhookResponse = await fetch(env.N8N_WEBHOOK_URL, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(webhookPayload),
        });

        const responseText = await webhookResponse.text();
        let azure: AzureWorkItemResponse | Record<string, unknown> | null = null;

        if (responseText) {
            try {
                azure = JSON.parse(responseText) as AzureWorkItemResponse;
            } catch {
                azure = {raw: responseText};
            }
        }

        if (!webhookResponse.ok) {
            return {
                ok: false,
                status: 502,
                error: "Falha ao enviar chamado",
                details: azure,
            };
        }

        const {workItemId, workItemUrl} = extractAzureIds(azure);

        if (workItemId != null) {
            setTicketSuccess(ticketId, {workItemId, workItemUrl});
            return {
                ok: true,
                ticketId,
                status: "success",
                workItemId,
                workItemUrl,
            };
        }

        return {
            ok: true,
            ticketId,
            status: "pending",
        };
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Erro interno ao criar chamado";
        return {ok: false, status: 500, error: message};
    }
}
