import {getServerSession} from "next-auth";
import {NextResponse} from "next/server";
import {authOptions} from "@/lib/auth/auth-options";
import {ACCESS_TOKEN_TTL_MS} from "@/lib/auth/constants";

/** Renova o access token JWT quando o refresh ainda é válido. */
export async function POST() {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        return NextResponse.json({error: "Não autenticado"}, {status: 401});
    }

    if (session.error === "RefreshTokenExpired") {
        return NextResponse.json({error: "Refresh expirado"}, {status: 401});
    }

    return NextResponse.json({
        ok: true,
        user: session.user,
        accessTokenExpires: Date.now() + ACCESS_TOKEN_TTL_MS,
    });
}
