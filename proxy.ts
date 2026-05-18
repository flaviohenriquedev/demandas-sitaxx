import {withAuth} from "next-auth/middleware";
import type {NextRequestWithAuth} from "next-auth/middleware";

export default withAuth({
    callbacks: {
        authorized: ({token, req}) => {
            const path = (req as NextRequestWithAuth).nextUrl.pathname;

            if (path === "/chamado" || path.startsWith("/api/tickets/anonymous")) {
                return true;
            }
            if (path === "/api/webhooks/n8n-callback") {
                return true;
            }
            if (/^\/api\/tickets\/[^/]+\/status$/.test(path)) {
                return true;
            }

            return Boolean(token) && token?.error !== "RefreshTokenExpired";
        },
    },
    pages: {
        signIn: "/login",
    },
});

export const config = {
    matcher: [
        "/((?!login|chamado|api/auth|api/tickets/anonymous|api/webhooks/n8n-callback|_next/static|_next/image|favicon.ico|.*\\..*).*)",
    ],
};
