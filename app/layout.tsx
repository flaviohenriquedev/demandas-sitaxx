import type {Metadata} from "next";
import {Geist, Geist_Mono} from "next/font/google";
import {AppSessionProvider} from "@/components/providers/session-provider";
import {ThemeProvider} from "@/components/providers/theme-provider";
import {SessionRefresh} from "@/components/hooks/session-refresh";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Demandas Sittax",
    description: "Painel de abertura de chamados para o Azure Boards",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="pt-BR"
            className={`${geistSans.variable} ${geistMono.variable} h-full`}
            data-theme="sittax"
            suppressHydrationWarning
        >
        <body className="min-h-full font-sans antialiased bg-base-200 text-base-content">
        <ThemeProvider>
            <AppSessionProvider>
                <SessionRefresh/>
                {children}
            </AppSessionProvider>
        </ThemeProvider>
        </body>
        </html>
    );
}
