import {NextResponse} from "next/server";
import {getTicketStatus} from "@/lib/tickets/callback-store";

type RouteParams = { params: Promise<{ ticketId: string }> };

export async function GET(_request: Request, {params}: RouteParams) {
    const {ticketId} = await params;

    if (!ticketId?.trim()) {
        return NextResponse.json({error: "ticketId inválido"}, {status: 400});
    }

    const record = getTicketStatus(ticketId);
    if (!record) {
        return NextResponse.json(
            {status: "unknown", ticketId, message: "Chamado não encontrado ou expirado"},
            {status: 404},
        );
    }

    return NextResponse.json(record);
}