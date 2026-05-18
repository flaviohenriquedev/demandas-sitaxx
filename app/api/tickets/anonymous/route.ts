import {NextResponse} from "next/server";
import {submitTicket} from "@/lib/tickets/submit-ticket";

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({error: "JSON inválido"}, {status: 400});
    }

    const result = await submitTicket({
        body,
        anonymous: true,
        user: null,
    });

    if (!result.ok) {
        return NextResponse.json(
            {
                error: result.error,
                issues: result.issues,
                details: result.details,
            },
            {status: result.status},
        );
    }

    return NextResponse.json({
        ok: true,
        ticketId: result.ticketId,
        status: result.status,
        workItemId: result.workItemId,
        workItemUrl: result.workItemUrl,
    });
}
