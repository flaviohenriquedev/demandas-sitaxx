import {getServerSession} from "next-auth";
import {NextResponse} from "next/server";
import {authOptions} from "@/lib/auth/auth-options";
import {submitTicket} from "@/lib/tickets/submit-ticket";

export async function POST(request: Request) {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        return NextResponse.json({error: "Não autenticado"}, {status: 401});
    }

    if (session.error === "RefreshTokenExpired") {
        return NextResponse.json({error: "Sessão expirada"}, {status: 401});
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({error: "JSON inválido"}, {status: 400});
    }

    const result = await submitTicket({
        body,
        anonymous: false,
        user: {
            id: session.user.id,
            email: session.user.email ?? "",
            name: session.user.name ?? "",
        },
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
