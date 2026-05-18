import type {NextAuthOptions} from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import {findActiveUserByEmail, findActiveUserById} from "@/lib/db/users";
import {hasServerEnv} from "@/lib/config/env";
import {
    ACCESS_TOKEN_TTL_MS,
    REFRESH_TOKEN_TTL_MS,
} from "@/lib/auth/constants";

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            id: "credentials",
            name: "Credenciais Sittax",
            credentials: {
                email: {label: "E-mail", type: "email"},
                password: {label: "Senha", type: "password"},
            },
            async authorize(credentials) {
                if (!hasServerEnv()) {
                    throw new Error("Servidor não configurado");
                }

                const email = credentials?.email?.trim().toLowerCase();
                const password = credentials?.password;

                if (!email || !password) {
                    return null;
                }

                const user = await findActiveUserByEmail(email);
                if (!user) return null;

                const valid = await bcrypt.compare(password, user.password_hash);
                if (!valid) return null;

                return {
                    id: user.id,
                    email: user.email,
                    name: user.display_name,
                };
            },
        }),
    ],
    session: {
        strategy: "jwt",
        maxAge: REFRESH_TOKEN_TTL_MS / 1000,
    },
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async jwt({token, user}) {
            const now = Date.now();

            if (user) {
                return {
                    ...token,
                    sub: user.id,
                    email: user.email,
                    name: user.name,
                    accessTokenExpires: now + ACCESS_TOKEN_TTL_MS,
                    refreshTokenExpires: now + REFRESH_TOKEN_TTL_MS,
                    error: undefined,
                };
            }

            if (
                token.refreshTokenExpires &&
                now >= (token.refreshTokenExpires as number)
            ) {
                return {...token, error: "RefreshTokenExpired"};
            }

            if (token.accessTokenExpires && now < (token.accessTokenExpires as number)) {
                return token;
            }

            if (!token.sub || !hasServerEnv()) {
                return {...token, error: "RefreshAccessTokenError"};
            }

            const dbUser = await findActiveUserById(token.sub);
            if (!dbUser) {
                return {...token, error: "RefreshAccessTokenError"};
            }

            return {
                ...token,
                email: dbUser.email,
                name: dbUser.display_name,
                accessTokenExpires: now + ACCESS_TOKEN_TTL_MS,
                error: undefined,
            };
        },
        async session({session, token}) {
            if (session.user) {
                session.user.id = token.sub ?? "";
                session.user.email = token.email ?? "";
                session.user.name = token.name ?? "";
            }
            session.error = token.error as string | undefined;
            session.accessTokenExpires = token.accessTokenExpires as number | undefined;
            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
};
