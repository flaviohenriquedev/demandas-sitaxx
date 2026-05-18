import {NextResponse} from "next/server";
import {isN8nCallbackAuthorized} from "@/lib/auth/verify-n8n-callback";
import {setTicketError, setTicketSuccess,} from "@/lib/tickets/callback-store";
import {parseN8nCallbackBody} from "@/lib/tickets/parse-n8n-callback";

/**
 * Webhook de retorno do n8n — chamado após criar o work item no Azure.
 * O n8n deve enviar pelo menos: { "ticketId": "...", "workItemId": 12345 }
 */
export async function POST(request: Request) {
    if (!isN8nCallbackAuthorized(request)) {
        return NextResponse.json({error: "Não autorizado"}, {status: 401});
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({error: "JSON inválido"}, {status: 400});
    }

    const parsed = parseN8nCallbackBody(body);
    if (!parsed) {
        return NextResponse.json(
            {
                error: "Payload inválido",
                hint: "Envie ticketId e workItemId (ou id do Azure)",
            },
            {status: 400},
        );
    }

    const record =
        parsed.status === "error"
            ? setTicketError(parsed.ticketId, parsed.error ?? "Erro no workflow n8n")
            : setTicketSuccess(parsed.ticketId, {
                workItemId: parsed.workItemId,
                workItemUrl: parsed.workItemUrl,
            });

    return NextResponse.json({ok: true, ...record});
}
