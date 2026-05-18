import {redirect} from "next/navigation";
import {AppShell} from "@/components/layout/app-shell";
import {TicketForm} from "@/components/tickets/ticket-form";
import {getSession} from "@/lib/auth/session";

export default async function HomePage() {
    const session = await getSession();

    if (!session?.user || session.error === "RefreshTokenExpired") {
        redirect("/login");
    }

    return (
        <AppShell>
            <TicketForm/>
        </AppShell>
    );
}
