import {timingSafeEqual} from "crypto";

export function isN8nCallbackAuthorized(request: Request): boolean {
    const secret = process.env.N8N_CALLBACK_SECRET?.trim();
    if (!secret) return true;

    const headerSecret =
        request.headers.get("x-n8n-secret") ??
        request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

    if (!headerSecret) return false;

    const expected = Buffer.from(secret, "utf8");
    const received = Buffer.from(headerSecret, "utf8");

    if (expected.length !== received.length) return false;
    return timingSafeEqual(expected, received);
}
